// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createActivity } from "../activity/activityService";
import { createEntry, listEntries, deleteEntry } from "./timeEntryService";
import { NotFoundError } from "../auth/ownership";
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
let db;
const U = "user_a";
beforeEach(async () => {
    const c = new PGlite();
    db = drizzle(c);
    await c.exec(DDL);
});
describe("timeEntryService", () => {
    it("N5: create + list、mood 往復", async () => {
        const a = await createActivity(db, U, "ジョギング");
        const e = await createEntry(db, U, {
            activityId: a.id,
            durationMin: 60,
            mood: "good",
            loggedDate: "2026-05-01",
        });
        expect(e.durationMin).toBe(60);
        expect(e.mood).toBe("good");
        const list = await listEntries(db, U);
        expect(list).toHaveLength(1);
    });
    it("E2: duration 非15倍数は 400(zod)", async () => {
        const a = await createActivity(db, U, "x");
        await expect(createEntry(db, U, {
            activityId: a.id,
            durationMin: 10,
            mood: "normal",
            loggedDate: "2026-05-01",
        })).rejects.toThrow();
    });
    it("E4: 不正 mood は zod エラー", async () => {
        const a = await createActivity(db, U, "x");
        await expect(createEntry(db, U, {
            activityId: a.id,
            durationMin: 15,
            mood: "amazing",
            loggedDate: "2026-05-01",
        })).rejects.toThrow();
    });
    it("終了<開始 は zod エラー", async () => {
        const a = await createActivity(db, U, "x");
        await expect(createEntry(db, U, {
            activityId: a.id,
            durationMin: 60,
            mood: "normal",
            loggedDate: "2026-05-01",
            startedAt: "2026-05-01T10:00:00.000Z",
            endedAt: "2026-05-01T09:00:00.000Z",
        })).rejects.toThrow();
    });
    it("E1(SEC-001): 他人の activity への記録は NotFound", async () => {
        const other = await createActivity(db, "user_b", "他人の");
        await expect(createEntry(db, U, {
            activityId: other.id,
            durationMin: 15,
            mood: "normal",
            loggedDate: "2026-05-01",
        })).rejects.toThrow(NotFoundError);
    });
    it("E3(SEC-001): 他人の entry 削除は NotFound", async () => {
        const a = await createActivity(db, "user_b", "他人の");
        const e = await createEntry(db, "user_b", {
            activityId: a.id,
            durationMin: 15,
            mood: "normal",
            loggedDate: "2026-05-01",
        });
        await expect(deleteEntry(db, U, e.id)).rejects.toThrow(NotFoundError);
    });
    it("期間フィルタで絞り込み", async () => {
        const a = await createActivity(db, U, "x");
        await createEntry(db, U, {
            activityId: a.id,
            durationMin: 15,
            mood: "normal",
            loggedDate: "2026-05-01",
        });
        await createEntry(db, U, {
            activityId: a.id,
            durationMin: 15,
            mood: "normal",
            loggedDate: "2026-06-01",
        });
        const may = await listEntries(db, U, {
            from: "2026-05-01",
            to: "2026-05-31",
        });
        expect(may).toHaveLength(1);
    });
});
