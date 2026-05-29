/**
 * DB スキーマ (Drizzle + Neon Postgres)。
 * 設計: docs/_shared/db/001__shared_db_SPEC.md
 * 全行 user_id スコープ(SEC-001 はアプリ層 withOwner で強制)。
 */
import { sql } from 'drizzle-orm';
import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  smallint,
  date,
  index,
  check,
} from 'drizzle-orm/pg-core';

export const activities = pgTable(
  'activities',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    name: text('name').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
  },
  (t) => ({
    byUserArchived: index('activities_user_archived_idx').on(t.userId, t.archivedAt),
    nameLen: check('activities_name_len', sql`char_length(${t.name}) BETWEEN 1 AND 100`),
  }),
);

export const timeEntries = pgTable(
  'time_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    activityId: uuid('activity_id')
      .notNull()
      .references(() => activities.id, { onDelete: 'cascade' }),
    startedAt: timestamp('started_at', { withTimezone: true }),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    durationMin: integer('duration_min').notNull(),
    // [論点-001] 解決: -2(very_bad)〜+2(very_good), 0=normal
    mood: smallint('mood').notNull().default(0),
    loggedDate: date('logged_date').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    byUserDate: index('entries_user_date_idx').on(t.userId, t.loggedDate),
    byUserActivity: index('entries_user_activity_idx').on(t.userId, t.activityId),
    durationValid: check('entries_duration_valid', sql`${t.durationMin} > 0 AND ${t.durationMin} % 15 = 0`),
    moodRange: check('entries_mood_range', sql`${t.mood} BETWEEN -2 AND 2`),
  }),
);

export const costLog = pgTable('cost_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id'),
  provider: text('provider').notNull(),
  metric: text('metric').notNull(),
  count: integer('count').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type ActivityRow = typeof activities.$inferSelect;
export type TimeEntryRow = typeof timeEntries.$inferSelect;
