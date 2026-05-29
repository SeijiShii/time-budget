// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { createActivity, renameActivity, archiveActivity, listActivitiesWithStats, } from './activityService';
import { NotFoundError } from '../auth/ownership';
const DDL = `
CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL, name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz,
  CONSTRAINT activities_name_len CHECK (char_length(name) BETWEEN 1 AND 100)
);
CREATE TABLE time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
  activity_id uuid NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  started_at timestamptz, ended_at timestamptz, duration_min integer NOT NULL,
  mood smallint NOT NULL DEFAULT 0, logged_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entries_duration_valid CHECK (duration_min > 0 AND duration_min % 15 = 0),
  CONSTRAINT entries_mood_range CHECK (mood BETWEEN -2 AND 2)
);
`;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db;
const U = 'user_a';
beforeEach(async () => {
    const c = new PGlite();
    db = drizzle(c);
    await c.exec(DDL);
});
describe('activityService', () => {
    it('N1: create + list', async () => {
        const a = await createActivity(db, U, 'ジョギング');
        expect(a.name).toBe('ジョギング');
        const list = await listActivitiesWithStats(db, U);
        expect(list).toHaveLength(1);
        expect(list[0].totalMin).toBe(0);
    });
    it('E1: 空名はバリデーションエラー', async () => {
        await expect(createActivity(db, U, '   ')).rejects.toThrow();
    });
    it('B1: 101 文字はエラー / 100 文字 OK', async () => {
        await expect(createActivity(db, U, 'x'.repeat(101))).rejects.toThrow();
        await expect(createActivity(db, U, 'x'.repeat(100))).resolves.toBeTruthy();
    });
    it('E2(SEC-001): 他人の活動 rename は NotFound', async () => {
        const other = await createActivity(db, 'user_b', '他人の');
        await expect(renameActivity(db, U, other.id, 'のっとり')).rejects.toThrow(NotFoundError);
    });
    it('archive で一覧から消える(記録は残せる)', async () => {
        const a = await createActivity(db, U, 'アーカイブ対象');
        await archiveActivity(db, U, a.id);
        const list = await listActivitiesWithStats(db, U);
        expect(list).toHaveLength(0);
    });
    it('rename で名前更新', async () => {
        const a = await createActivity(db, U, '旧名');
        const r = await renameActivity(db, U, a.id, '新名');
        expect(r.name).toBe('新名');
    });
});
