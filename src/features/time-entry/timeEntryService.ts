/**
 * time-entry サービス層(db-injected、owner-check、Zod 検証 SEC-002)。
 * 設計: docs/time-entry/001_time-entry_SPEC.md
 */
import { and, eq, gte, lte } from 'drizzle-orm';
import { z } from 'zod';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { activities, timeEntries } from '../../../db/schema';
import { requireOwner } from '../auth/ownership';
import { MOODS, MOOD_VALUE, type Mood } from '@/types/mood';
import type { TimeEntry } from '@/types/models';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;

export const entryInputSchema = z
  .object({
    activityId: z.string().uuid(),
    startedAt: z.string().datetime().nullish(),
    endedAt: z.string().datetime().nullish(),
    durationMin: z
      .number()
      .int()
      .positive()
      .refine((n) => n % 15 === 0, '15分単位で入力してね'),
    mood: z.enum(MOODS),
    loggedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .refine(
    (v) => !(v.startedAt && v.endedAt) || new Date(v.endedAt) >= new Date(v.startedAt),
    { message: '終了は開始より後にしてね', path: ['endedAt'] },
  );

export type EntryInput = z.infer<typeof entryInputSchema>;

const moodFromValue = (v: number): Mood =>
  (Object.keys(MOOD_VALUE) as Mood[]).find((m) => MOOD_VALUE[m] === v) ?? 'normal';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toEntry = (r: any): TimeEntry => ({
  id: r.id,
  userId: r.userId,
  activityId: r.activityId,
  startedAt: r.startedAt ? new Date(r.startedAt).toISOString() : null,
  endedAt: r.endedAt ? new Date(r.endedAt).toISOString() : null,
  durationMin: Number(r.durationMin),
  mood: moodFromValue(Number(r.mood)),
  loggedDate: typeof r.loggedDate === 'string' ? r.loggedDate : String(r.loggedDate),
  createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
});

async function assertOwnsActivity(db: Db, userId: string, activityId: string) {
  const [row] = await db.select().from(activities).where(eq(activities.id, activityId)).limit(1);
  requireOwner(row ?? null, userId); // 他人/不在 activity は NotFound(SEC-001)
}

export async function createEntry(db: Db, userId: string, raw: unknown): Promise<TimeEntry> {
  const input = entryInputSchema.parse(raw);
  await assertOwnsActivity(db, userId, input.activityId);
  const [row] = await db
    .insert(timeEntries)
    .values({
      userId,
      activityId: input.activityId,
      startedAt: input.startedAt ? new Date(input.startedAt) : null,
      endedAt: input.endedAt ? new Date(input.endedAt) : null,
      durationMin: input.durationMin,
      mood: MOOD_VALUE[input.mood],
      loggedDate: input.loggedDate,
    })
    .returning();
  return toEntry(row!);
}

export interface ListEntryFilter {
  from?: string;
  to?: string;
  activityId?: string;
}

export async function listEntries(db: Db, userId: string, filter: ListEntryFilter = {}): Promise<TimeEntry[]> {
  const conds = [eq(timeEntries.userId, userId)];
  if (filter.from) conds.push(gte(timeEntries.loggedDate, filter.from));
  if (filter.to) conds.push(lte(timeEntries.loggedDate, filter.to));
  if (filter.activityId) conds.push(eq(timeEntries.activityId, filter.activityId));
  const rows = await db.select().from(timeEntries).where(and(...conds));
  return rows.map(toEntry);
}

export async function deleteEntry(db: Db, userId: string, id: string): Promise<void> {
  const [row] = await db.select().from(timeEntries).where(eq(timeEntries.id, id)).limit(1);
  requireOwner(row ?? null, userId);
  await db.delete(timeEntries).where(and(eq(timeEntries.id, id), eq(timeEntries.userId, userId)));
}
