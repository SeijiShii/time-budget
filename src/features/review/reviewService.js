/**
 * review サービス層。期間フィルタ集計(perActivity = aggregateByActivity 共用 R3 + overall)。
 * 設計: docs/review/001_review_SPEC.md
 */
import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { timeEntries } from '../../../db/schema';
import { aggregateByActivity } from '../../../db/queries/aggregateByActivity';
import { valueToMood } from '@/types/mood';
export async function getReview(db, userId, range = {}) {
    const perActivity = await aggregateByActivity(db, userId, range);
    const conds = [eq(timeEntries.userId, userId)];
    if (range.from)
        conds.push(gte(timeEntries.loggedDate, range.from));
    if (range.to)
        conds.push(lte(timeEntries.loggedDate, range.to));
    const [agg] = await db
        .select({
        totalMin: sql `coalesce(sum(${timeEntries.durationMin}), 0)::int`,
        avgRaw: sql `avg(${timeEntries.mood})`,
        entryCount: sql `count(${timeEntries.id})::int`,
    })
        .from(timeEntries)
        .where(and(...conds));
    const avgMoodValue = agg?.avgRaw == null ? 0 : Number(agg.avgRaw);
    const overall = {
        totalMin: Number(agg?.totalMin ?? 0),
        avgMoodValue,
        avgMood: valueToMood(avgMoodValue),
        entryCount: Number(agg?.entryCount ?? 0),
    };
    return { perActivity, overall };
}
