import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { activities, timeEntries } from "../schema";
import { aggregateByActivity } from "./aggregateByActivity";
const DDL = `
CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz,
  CONSTRAINT activities_name_len CHECK (char_length(name) BETWEEN 1 AND 100)
);
CREATE TABLE time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  activity_id uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  started_at timestamptz,
  ended_at timestamptz,
  duration_min integer NOT NULL,
  mood smallint NOT NULL DEFAULT 0,
  logged_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entries_duration_valid CHECK (duration_min > 0 AND duration_min % 15 = 0),
  CONSTRAINT entries_mood_range CHECK (mood BETWEEN -2 AND 2)
);
`;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db;
let client;
const USER = "user_a";
beforeEach(async () => {
    client = new PGlite();
    db = drizzle(client);
    await client.exec(DDL);
});
async function addActivity(name, userId = USER) {
    const [row] = await db
        .insert(activities)
        .values({ userId, name })
        .returning({ id: activities.id });
    return row.id;
}
async function addEntry(activityId, durationMin, mood, loggedDate, userId = USER) {
    await db
        .insert(timeEntries)
        .values({ userId, activityId, durationMin, mood, loggedDate });
}
describe("aggregateByActivity", () => {
    it("N1: 活動別 SUM/AVG/COUNT(全期間)", async () => {
        const a = await addActivity("ジョギング");
        const b = await addActivity("SNS");
        await addEntry(a, 60, 1, "2026-05-01");
        await addEntry(a, 60, 1, "2026-05-02");
        await addEntry(b, 30, -1, "2026-05-01");
        const res = await aggregateByActivity(db, USER);
        const jog = res.find((r) => r.name === "ジョギング");
        const sns = res.find((r) => r.name === "SNS");
        expect(jog.totalMin).toBe(120);
        expect(jog.avgMoodValue).toBeCloseTo(1);
        expect(jog.avgMood).toBe("good");
        expect(jog.entryCount).toBe(2);
        expect(sns.totalMin).toBe(30);
        expect(sns.avgMood).toBe("bad");
    });
    it("期間フィルタ(review 用)で範囲外を除外", async () => {
        const a = await addActivity("読書");
        await addEntry(a, 45, 2, "2026-05-01");
        await addEntry(a, 15, 2, "2026-06-15"); // 範囲外
        const res = await aggregateByActivity(db, USER, {
            from: "2026-05-01",
            to: "2026-05-31",
        });
        expect(res[0].totalMin).toBe(45);
        expect(res[0].entryCount).toBe(1);
    });
    it("B2: 記録ゼロの活動は totalMin=0, avgMood=normal で残る", async () => {
        await addActivity("まだ記録なし");
        const res = await aggregateByActivity(db, USER);
        expect(res[0].totalMin).toBe(0);
        expect(res[0].entryCount).toBe(0);
        expect(res[0].avgMood).toBe("normal");
    });
    it("E2(SEC-001): 他ユーザーのデータは集計に含まれない", async () => {
        const mine = await addActivity("自分の活動", USER);
        await addEntry(mine, 60, 1, "2026-05-01", USER);
        const other = await addActivity("他人の活動", "user_b");
        await addEntry(other, 30, 2, "2026-05-01", "user_b");
        const res = await aggregateByActivity(db, USER);
        expect(res).toHaveLength(1);
        expect(res[0].name).toBe("自分の活動");
    });
    it("アーカイブ済み活動は除外", async () => {
        const a = await addActivity("アクティブ");
        await addActivity("アーカイブ予定");
        // archive the second
        await client.exec(`UPDATE activities SET archived_at = now() WHERE name = 'アーカイブ予定'`);
        await addEntry(a, 15, 0, "2026-05-01");
        const res = await aggregateByActivity(db, USER);
        expect(res.map((r) => r.name)).toEqual(["アクティブ"]);
    });
    it("CHECK: duration 非15倍数は拒否", async () => {
        const a = await addActivity("x");
        await expect(addEntry(a, 10, 0, "2026-05-01")).rejects.toThrow();
    });
    it("CHECK: mood 範囲外は拒否", async () => {
        const a = await addActivity("y");
        await expect(addEntry(a, 15, 3, "2026-05-01")).rejects.toThrow();
    });
    it("降順(時間総計)でソートされる", async () => {
        const a = await addActivity("短い");
        const b = await addActivity("長い");
        await addEntry(a, 15, 0, "2026-05-01");
        await addEntry(b, 120, 0, "2026-05-01");
        const res = await aggregateByActivity(db, USER);
        expect(res.map((r) => r.name)).toEqual(["長い", "短い"]);
    });
});
