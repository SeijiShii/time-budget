// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { createActivity } from '../activity/activityService';
import { createEntry } from '../time-entry/timeEntryService';
import { getReview } from './reviewService';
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
const U = 'user_a';
beforeEach(async () => {
    const c = new PGlite();
    db = drizzle(c);
    await c.exec(DDL);
});
describe('reviewService', () => {
    it('N1: perActivity + overall(全体ムード平均はエントリ平均)', async () => {
        const a = await createActivity(db, U, 'A');
        const b = await createActivity(db, U, 'B');
        await createEntry(db, U, { activityId: a.id, durationMin: 60, mood: 'good', loggedDate: '2026-05-01' });
        await createEntry(db, U, { activityId: a.id, durationMin: 60, mood: 'good', loggedDate: '2026-05-02' });
        await createEntry(db, U, { activityId: b.id, durationMin: 30, mood: 'bad', loggedDate: '2026-05-01' });
        const r = await getReview(db, U, { from: '2026-05-01', to: '2026-05-31' });
        expect(r.overall.totalMin).toBe(150);
        expect(r.overall.entryCount).toBe(3);
        // (1 + 1 + -1) / 3 = 0.33 -> normal
        expect(r.overall.avgMood).toBe('normal');
        expect(r.perActivity).toHaveLength(2);
        expect(r.perActivity[0].name).toBe('A'); // 時間降順
    });
    it('記録ゼロ期間は overall 0 / normal', async () => {
        const r = await getReview(db, U, { from: '2026-01-01', to: '2026-01-31' });
        expect(r.overall.totalMin).toBe(0);
        expect(r.overall.avgMood).toBe('normal');
    });
});
