/**
 * aggregateByActivity — 活動別の時間総計 / ムード平均 / 記録数を集計。
 * spec-review R3: activity(全期間 = range なし)と review(期間 = from/to)が共用。
 * 設計: docs/_shared/db/002__shared_db_PLAN.md, docs/SPEC_REVIEW_20260529.md R3。
 * アクティブ活動(archived_at IS NULL)を user_id スコープで集計。記録ゼロの活動も 0 で返す。
 */
import { and, eq, gte, isNull, lte, sql } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { activities, timeEntries } from '../schema';
import { valueToMood } from '../../src/types/mood';
import type { ActivityWithStats } from '../../src/types/models';

export interface AggregateRange {
  from?: string; // YYYY-MM-DD inclusive
  to?: string; // YYYY-MM-DD inclusive
}

const iso = (v: unknown): string =>
  v instanceof Date ? v.toISOString() : String(v);

export async function aggregateByActivity(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db: PgDatabase<any, any, any>,
  userId: string,
  range: AggregateRange = {},
): Promise<ActivityWithStats[]> {
  // 期間条件は JOIN 側に置く(記録ゼロの活動も結果に残すため)
  const joinConds = [eq(timeEntries.activityId, activities.id)];
  if (range.from) joinConds.push(gte(timeEntries.loggedDate, range.from));
  if (range.to) joinConds.push(lte(timeEntries.loggedDate, range.to));

  const rows = await db
    .select({
      id: activities.id,
      userId: activities.userId,
      name: activities.name,
      createdAt: activities.createdAt,
      archivedAt: activities.archivedAt,
      totalMin: sql<number>`coalesce(sum(${timeEntries.durationMin}), 0)::int`,
      avgRaw: sql<number | null>`avg(${timeEntries.mood})`,
      entryCount: sql<number>`count(${timeEntries.id})::int`,
    })
    .from(activities)
    .leftJoin(timeEntries, and(...joinConds))
    .where(and(eq(activities.userId, userId), isNull(activities.archivedAt)))
    .groupBy(activities.id)
    .orderBy(sql`coalesce(sum(${timeEntries.durationMin}), 0) desc`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rows.map((r: any) => {
    const avgMoodValue = r.avgRaw == null ? 0 : Number(r.avgRaw);
    return {
      id: r.id,
      userId: r.userId,
      name: r.name,
      createdAt: iso(r.createdAt),
      archivedAt: r.archivedAt ? iso(r.archivedAt) : null,
      totalMin: Number(r.totalMin),
      avgMoodValue,
      avgMood: valueToMood(avgMoodValue),
      entryCount: Number(r.entryCount),
    } satisfies ActivityWithStats;
  });
}
