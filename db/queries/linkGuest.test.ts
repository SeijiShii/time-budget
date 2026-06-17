import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import { activities, timeEntries } from "../schema";
import { linkGuest } from "./linkGuest";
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
  started_at timestamptz, ended_at timestamptz,
  duration_min integer NOT NULL,
  mood smallint NOT NULL DEFAULT 0,
  logged_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entries_duration_valid CHECK (duration_min > 0 AND duration_min % 15 = 0),
  CONSTRAINT entries_mood_range CHECK (mood BETWEEN -2 AND 2)
);
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any;
let client: PGlite;
beforeEach(async () => {
  client = new PGlite();
  db = drizzle(client);
  // 本番 neon-http パリティ: db.transaction 非対応 (throw)。linkGuest が transaction に
  // 依存していないことを保証する (C20260617-001 回帰防止)。
  db.transaction = () => {
    throw new Error("No transactions support in neon-http driver");
  };
  await client.exec(DDL);
});

describe("linkGuest (spec-review R4)", () => {
  it("N4: ゲストの活動/記録を新 userId へ付け替え", async () => {
    const [a] = await db
      .insert(activities)
      .values({ userId: "guest_x", name: "散歩" })
      .returning({ id: activities.id });
    await db
      .insert(timeEntries)
      .values({
        userId: "guest_x",
        activityId: a.id,
        durationMin: 30,
        mood: 1,
        loggedDate: "2026-05-01",
      });

    const res = await linkGuest(db, "guest_x", "user_real");
    expect(res.activitiesMoved).toBe(1);
    expect(res.entriesMoved).toBe(1);

    // 新 userId で集計でき、旧 guest では空
    const mine = await aggregateByActivity(db, "user_real");
    expect(mine).toHaveLength(1);
    expect(mine[0]!.totalMin).toBe(30);
    const guest = await aggregateByActivity(db, "guest_x");
    expect(guest).toHaveLength(0);
  });

  it("B1: データ 0 件のゲストでも正常終了", async () => {
    const res = await linkGuest(db, "guest_empty", "user_real");
    expect(res).toEqual({ activitiesMoved: 0, entriesMoved: 0 });
  });

  it("同一 ID は no-op", async () => {
    const res = await linkGuest(db, "user_same", "user_same");
    expect(res).toEqual({ activitiesMoved: 0, entriesMoved: 0 });
  });

  it("他ゲストのデータは付け替えない", async () => {
    await db.insert(activities).values({ userId: "guest_x", name: "A" });
    await db.insert(activities).values({ userId: "guest_y", name: "B" });
    await linkGuest(db, "guest_x", "user_real");
    const y = await db
      .select()
      .from(activities)
      .where(eq(activities.userId, "guest_y"));
    expect(y).toHaveLength(1);
  });
});
