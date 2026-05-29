/**
 * activity サービス層(db-injected、owner-check)。Vercel handler から呼ぶ純粋ロジック。
 * テストは pglite で実 DB 検証(no-key)。設計: docs/activity/001_activity_SPEC.md
 */
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { activities } from '../../../db/schema';
import { aggregateByActivity } from '../../../db/queries/aggregateByActivity';
import { requireOwner } from '../auth/ownership';
import type { Activity, ActivityWithStats } from '@/types/models';

export const activityNameSchema = z.string().trim().min(1, '活動名を入力してね').max(100);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;

const toActivity = (r: typeof activities.$inferSelect): Activity => ({
  id: r.id,
  userId: r.userId,
  name: r.name,
  createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  archivedAt: r.archivedAt ? (r.archivedAt instanceof Date ? r.archivedAt.toISOString() : String(r.archivedAt)) : null,
});

/** 全期間集計付きのアクティブ活動一覧(提案ムード/一覧用)。 */
export function listActivitiesWithStats(db: Db, userId: string): Promise<ActivityWithStats[]> {
  return aggregateByActivity(db, userId);
}

export async function createActivity(db: Db, userId: string, rawName: string): Promise<Activity> {
  const name = activityNameSchema.parse(rawName);
  const [row] = await db.insert(activities).values({ userId, name }).returning();
  return toActivity(row!);
}

async function getOwned(db: Db, userId: string, id: string) {
  const [row] = await db.select().from(activities).where(eq(activities.id, id)).limit(1);
  return requireOwner(row ?? null, userId); // 他人/不在は NotFoundError(SEC-001)
}

export async function renameActivity(db: Db, userId: string, id: string, rawName: string): Promise<Activity> {
  await getOwned(db, userId, id);
  const name = activityNameSchema.parse(rawName);
  const [row] = await db
    .update(activities)
    .set({ name })
    .where(and(eq(activities.id, id), eq(activities.userId, userId)))
    .returning();
  return toActivity(row!);
}

export async function archiveActivity(db: Db, userId: string, id: string): Promise<Activity> {
  await getOwned(db, userId, id);
  const [row] = await db
    .update(activities)
    .set({ archivedAt: new Date() })
    .where(and(eq(activities.id, id), eq(activities.userId, userId)))
    .returning();
  return toActivity(row!);
}
