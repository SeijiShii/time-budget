// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { collectServiceInfo } from "./collect";

const DDL = `
CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
  name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz);
CREATE TABLE time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
  activity_id uuid NOT NULL, started_at timestamptz, ended_at timestamptz,
  duration_min integer NOT NULL, mood smallint NOT NULL DEFAULT 0,
  logged_date date NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE cost_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text,
  provider text NOT NULL, metric text NOT NULL, count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now());
`;

const NOW = new Date("2026-06-08T00:00:00.000Z");
const d = (ms: number) => new Date(NOW.getTime() + ms);
const DAY = 24 * 60 * 60 * 1000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any;
let raw: PGlite;
beforeEach(async () => {
  raw = new PGlite();
  db = drizzle(raw);
  await raw.exec(DDL);
});

async function addActivity(userId: string, name = "act"): Promise<string> {
  const r = await raw.query<{ id: string }>(
    `INSERT INTO activities (user_id, name) VALUES ($1, $2) RETURNING id`,
    [userId, name],
  );
  return r.rows[0]!.id;
}
async function addEntry(userId: string, activityId: string, createdAt: Date) {
  await raw.query(
    `INSERT INTO time_entries (user_id, activity_id, duration_min, mood, logged_date, created_at)
     VALUES ($1, $2, 15, 0, $3, $4)`,
    [
      userId,
      activityId,
      createdAt.toISOString().slice(0, 10),
      createdAt.toISOString(),
    ],
  );
}
async function addCost(provider: string, metric: string) {
  await raw.query(`INSERT INTO cost_log (provider, metric) VALUES ($1, $2)`, [
    provider,
    metric,
  ]);
}
const metric = (
  info: { metrics: { key: string; value: number }[] },
  key: string,
) => info.metrics.find((m) => m.key === key)?.value;

describe("collectServiceInfo", () => {
  it("U1: 集計値が正しい (mau/活動/記録/24h/tip/収益)", async () => {
    const aA = await addActivity("guest_a");
    await addActivity("user_b"); // 2 activity (両方 active)
    await addEntry("guest_a", aA, d(-2 * DAY));
    await addEntry("guest_a", aA, d(-1 * 60 * 60 * 1000)); // 24h 内
    await addEntry("user_b", aA, d(-3 * DAY)); // 別ユーザー
    await addCost("stripe", "tip:evt_1");
    await addCost("stripe", "tip:evt_2");

    const info = await collectServiceInfo(db, { now: NOW });
    expect(metric(info, "mau")).toBe(2);
    expect(metric(info, "total_activities")).toBe(2);
    expect(metric(info, "total_entries")).toBe(3);
    expect(metric(info, "entries_24h")).toBe(1);
    expect(metric(info, "tip_count")).toBe(2);
    expect(metric(info, "tip_total_yen")).toBe(200);
    expect(info.status).toBe("ok");
  });

  it("U2: 空 DB で全 metric=0, status=ok", async () => {
    const info = await collectServiceInfo(db, { now: NOW });
    for (const m of info.metrics) expect(m.value).toBe(0);
    expect(info.status).toBe("ok");
  });

  it("U3: 固定フィールド (schemaVersion/service/iconUrl/version)", async () => {
    const info = await collectServiceInfo(db, { now: NOW });
    expect(info.schemaVersion).toBe(3);
    expect(info.service).toBe("time-budget");
    expect(info.iconUrl).toBe("https://time-budget.givers.work/favicon.svg");
    expect(info.version).toBe("0.1.0");
  });

  it("U17-U19: v3 summary は非空かつ一般向け (O38 技術用語なし)", async () => {
    const info = await collectServiceInfo(db, { now: NOW });
    expect(typeof info.summary).toBe("string");
    expect(info.summary.length).toBeGreaterThan(10);
    // O38: 技術用語を含まない
    expect(info.summary).not.toMatch(
      /schemaVersion|API|SQL|JSON|endpoint|DB|データベース/i,
    );
  });

  it("U4: generatedAt は注入した now の ISO", async () => {
    const info = await collectServiceInfo(db, { now: NOW });
    expect(info.generatedAt).toBe(NOW.toISOString());
  });

  it("U12: 一部集計が失敗すると 0 埋め + status=degraded", async () => {
    await raw.exec(`DROP TABLE cost_log;`); // tip 集計が throw する
    const info = await collectServiceInfo(db, { now: NOW });
    expect(info.status).toBe("degraded");
    expect(metric(info, "tip_count")).toBe(0);
    expect(metric(info, "tip_total_yen")).toBe(0);
  });

  it("U13: mau は 30日 window 内のみ計数", async () => {
    const aA = await addActivity("guest_a");
    await addEntry("guest_a", aA, d(-10 * DAY)); // 内
    await addEntry("user_b", aA, d(-40 * DAY)); // 外
    const info = await collectServiceInfo(db, { now: NOW });
    expect(metric(info, "mau")).toBe(1);
  });

  it("U14: entries_24h は 24h 内のみ、total は全件", async () => {
    const aA = await addActivity("guest_a");
    await addEntry("guest_a", aA, d(-1 * 60 * 60 * 1000)); // 内
    await addEntry("guest_a", aA, d(-2 * DAY)); // 外
    const info = await collectServiceInfo(db, { now: NOW });
    expect(metric(info, "entries_24h")).toBe(1);
    expect(metric(info, "total_entries")).toBe(2);
  });

  it("U15: tip 集計は provider=stripe かつ metric=tip:* のみ", async () => {
    await addCost("stripe", "tip:evt_1");
    await addCost("openai", "inference"); // 非 tip
    await addCost("stripe", "other"); // tip でない
    const info = await collectServiceInfo(db, { now: NOW });
    expect(metric(info, "tip_count")).toBe(1);
  });

  it("U16: レスポンスに PII (user_id) を含まない", async () => {
    const aA = await addActivity("guest_secret_xyz");
    await addEntry("guest_secret_xyz", aA, d(-1 * DAY));
    const info = await collectServiceInfo(db, { now: NOW });
    expect(JSON.stringify(info)).not.toContain("guest_secret_xyz");
  });
});
