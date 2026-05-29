/**
 * review サービス層。期間フィルタ集計(perActivity = aggregateByActivity 共用 R3 + overall)。
 * 設計: docs/review/001_review_SPEC.md
 */
import { and, eq, gte, lte, sql } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { timeEntries } from '../../../db/schema';
import { aggregateByActivity, type AggregateRange } from '../../../db/queries/aggregateByActivity';
import { valueToMood } from '@/types/mood';
import type { ActivityWithStats, ReviewOverall } from '@/types/models';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;

export interface ReviewResult {
  perActivity: ActivityWithStats[];
  overall: ReviewOverall;
}

export async function getReview(db: Db, userId: string, range: AggregateRange = {}): Promise<ReviewResult> {
  const perActivity = await aggregateByActivity(db, userId, range);

  const conds = [eq(timeEntries.userId, userId)];
  if (range.from) conds.push(gte(timeEntries.loggedDate, range.from));
  if (range.to) conds.push(lte(timeEntries.loggedDate, range.to));

  const [agg] = await db
    .select({
      totalMin: sql<number>`coalesce(sum(${timeEntries.durationMin}), 0)::int`,
      avgRaw: sql<number | null>`avg(${timeEntries.mood})`,
      entryCount: sql<number>`count(${timeEntries.id})::int`,
    })
    .from(timeEntries)
    .where(and(...conds));

  const avgMoodValue = agg?.avgRaw == null ? 0 : Number(agg.avgRaw);
  const overall: ReviewOverall = {
    totalMin: Number(agg?.totalMin ?? 0),
    avgMoodValue,
    avgMood: valueToMood(avgMoodValue),
    entryCount: Number(agg?.entryCount ?? 0),
  };
  return { perActivity, overall };
}
