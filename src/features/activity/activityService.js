/**
 * activity サービス層(db-injected、owner-check)。Vercel handler から呼ぶ純粋ロジック。
 * テストは pglite で実 DB 検証(no-key)。設計: docs/activity/001_activity_SPEC.md
 */
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { activities } from '../../../db/schema';
import { aggregateByActivity } from '../../../db/queries/aggregateByActivity';
import { requireOwner } from '../auth/ownership';
export const activityNameSchema = z.string().trim().min(1, '活動名を入力してね').max(100);
const toActivity = (r) => ({
    id: r.id,
    userId: r.userId,
    name: r.name,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    archivedAt: r.archivedAt ? (r.archivedAt instanceof Date ? r.archivedAt.toISOString() : String(r.archivedAt)) : null,
});
/** 全期間集計付きのアクティブ活動一覧(提案ムード/一覧用)。 */
export function listActivitiesWithStats(db, userId) {
    return aggregateByActivity(db, userId);
}
export async function createActivity(db, userId, rawName) {
    const name = activityNameSchema.parse(rawName);
    const [row] = await db.insert(activities).values({ userId, name }).returning();
    return toActivity(row);
}
async function getOwned(db, userId, id) {
    const [row] = await db.select().from(activities).where(eq(activities.id, id)).limit(1);
    return requireOwner(row ?? null, userId); // 他人/不在は NotFoundError(SEC-001)
}
export async function renameActivity(db, userId, id, rawName) {
    await getOwned(db, userId, id);
    const name = activityNameSchema.parse(rawName);
    const [row] = await db
        .update(activities)
        .set({ name })
        .where(and(eq(activities.id, id), eq(activities.userId, userId)))
        .returning();
    return toActivity(row);
}
export async function archiveActivity(db, userId, id) {
    await getOwned(db, userId, id);
    const [row] = await db
        .update(activities)
        .set({ archivedAt: new Date() })
        .where(and(eq(activities.id, id), eq(activities.userId, userId)))
        .returning();
    return toActivity(row);
}
