/** ドメインモデル型。設計: docs/_shared/types/001__shared_types_SPEC.md */
import type { Mood } from './mood';

export interface Activity {
  id: string;
  userId: string;
  name: string;
  createdAt: string; // ISO
  archivedAt: string | null;
}

export interface TimeEntry {
  id: string;
  userId: string;
  activityId: string;
  startedAt: string | null;
  endedAt: string | null;
  durationMin: number;
  mood: Mood;
  loggedDate: string; // YYYY-MM-DD
  createdAt: string;
}

/** 活動 + 集計(全期間 or 期間)。aggregateByActivity の戻り(spec-review R3)。 */
export interface ActivityWithStats extends Activity {
  totalMin: number;
  avgMoodValue: number; // AVG(mood) 小数
  avgMood: Mood; // valueToMood(avgMoodValue)
  entryCount: number;
}

export interface ReviewOverall {
  totalMin: number;
  avgMoodValue: number;
  avgMood: Mood;
  entryCount: number;
}
