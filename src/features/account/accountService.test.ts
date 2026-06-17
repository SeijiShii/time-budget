// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createActivity } from "../activity/activityService";
import { createEntry, listEntries } from "../time-entry/timeEntryService";
import { listActivitiesWithStats } from "../activity/activityService";
import { purgeOwnerData } from "./accountService";

const DDL = `
CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL, name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz,
  CONSTRAINT activities_name_len CHECK (char_length(name) BETWEEN 1 AND 100));
CREATE TABLE time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
  activity_id uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  started_at timestamptz, ended_at timestamptz, duration_min integer NOT NULL,
  mood smallint NOT NULL DEFAULT 0, logged_date date NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entries_duration_valid CHECK (duration_min > 0 AND duration_min % 15 = 0),
  CONSTRAINT entries_mood_range CHECK (mood BETWEEN -2 AND 2));
`;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any;
const A = "guest_user_a";
const B = "guest_user_b";

async function seed(
  userId: string,
  activityCount: number,
  entriesPerActivity: number,
) {
  for (let i = 0; i < activityCount; i++) {
    const act = await createActivity(db, userId, `活動${i}`);
    for (let j = 0; j < entriesPerActivity; j++) {
      await createEntry(db, userId, {
        activityId: act.id,
        durationMin: 15,
        mood: "normal",
        loggedDate: "2026-06-01",
      });
    }
  }
}

beforeEach(async () => {
  const c = new PGlite();
  db = drizzle(c);
  // 本番 neon-http パリティ: db.transaction は本番ドライバで非対応 (throw) なので
  // テストでも無効化し、サービス層が transaction に依存していないことを保証する (C20260617-001 回帰防止)。
  db.transaction = () => {
    throw new Error("No transactions support in neon-http driver");
  };
  await c.exec(DDL);
});

describe("accountService.purgeOwnerData", () => {
  it("U1: owner の全 activities/entries を削除し件数を返す", async () => {
    await seed(A, 2, 3); // 2 activities, 6 entries
    const res = await purgeOwnerData(db, A);
    expect(res).toEqual({ deletedEntries: 6, deletedActivities: 2 });
    expect(await listActivitiesWithStats(db, A)).toHaveLength(0);
    expect(await listEntries(db, A)).toHaveLength(0);
  });

  it("U2: 空の owner に対してべき等 (0 件削除、エラーなし)", async () => {
    const res = await purgeOwnerData(db, A);
    expect(res).toEqual({ deletedEntries: 0, deletedActivities: 0 });
    // 2 回目も安全
    const res2 = await purgeOwnerData(db, A);
    expect(res2).toEqual({ deletedEntries: 0, deletedActivities: 0 });
  });

  it("U8(SEC-001): 他 owner のデータは削除されない", async () => {
    await seed(A, 1, 2);
    await seed(B, 2, 1);
    await purgeOwnerData(db, A);
    expect(await listActivitiesWithStats(db, B)).toHaveLength(2);
    expect(await listEntries(db, B)).toHaveLength(2);
  });

  it("U9: 削除後に entries の取りこぼしがない (cascade 整合)", async () => {
    await seed(A, 3, 4); // 12 entries
    await purgeOwnerData(db, A);
    expect(await listEntries(db, A)).toHaveLength(0);
  });

  it("削除後も再記録できる (利用継続可)", async () => {
    await seed(A, 1, 1);
    await purgeOwnerData(db, A);
    const act = await createActivity(db, A, "新しい活動");
    await createEntry(db, A, {
      activityId: act.id,
      durationMin: 30,
      mood: "good",
      loggedDate: "2026-06-02",
    });
    expect(await listEntries(db, A)).toHaveLength(1);
  });
});
