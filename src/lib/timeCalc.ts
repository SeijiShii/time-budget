/**
 * timeCalc — 開始/終了/経過の相互算出 + 15分丸め。
 * 設計: docs/time-entry/001_time-entry_SPEC.md §UC1-algo / 002 PLAN Phase 1。
 * 純関数(外部依存なし)。「最後に編集した2つから残り1つを算出」の "どの2つを使うか" は UI が決め、
 * 本関数は derive 対象を受け取って算出する。
 */

export interface TimeTriple {
  startedAt: Date | null;
  endedAt: Date | null;
  durationMin: number | null;
}

export type TimeField = 'startedAt' | 'endedAt' | 'durationMin';

export class TimeCalcError extends Error {}

/** 分を最寄りの15分に丸める(round half up = Math.round)。 */
export function roundTo15(min: number): number {
  return Math.round(min / 15) * 15;
}

/** 15の倍数かつ正か。 */
export function isValidDuration(min: number): boolean {
  return Number.isInteger(min) && min > 0 && min % 15 === 0;
}

const MS_PER_MIN = 60_000;

/**
 * triple のうち target フィールドを、残り2つから算出して返す(新しい triple)。
 * 算出に必要な2つが揃っていなければ target は変更せず返す。
 * ended < started になる場合は TimeCalcError。
 */
export function computeField(t: TimeTriple, target: TimeField): TimeTriple {
  const r: TimeTriple = { ...t };
  switch (target) {
    case 'durationMin': {
      if (t.startedAt && t.endedAt) {
        const min = (t.endedAt.getTime() - t.startedAt.getTime()) / MS_PER_MIN;
        if (min < 0) throw new TimeCalcError('ended_before_started');
        r.durationMin = roundTo15(min);
      }
      break;
    }
    case 'endedAt': {
      if (t.startedAt && t.durationMin != null) {
        if (t.durationMin < 0) throw new TimeCalcError('negative_duration');
        r.endedAt = new Date(t.startedAt.getTime() + t.durationMin * MS_PER_MIN);
      }
      break;
    }
    case 'startedAt': {
      if (t.endedAt && t.durationMin != null) {
        if (t.durationMin < 0) throw new TimeCalcError('negative_duration');
        r.startedAt = new Date(t.endedAt.getTime() - t.durationMin * MS_PER_MIN);
      }
      break;
    }
  }
  return r;
}

/**
 * 保存前の確定 duration を得る。
 * - started+ended があれば差分(15分丸め)
 * - なければ durationMin をそのまま(時刻なし記録を許可)
 * ended < started はエラー。確定できなければ null。
 */
export function resolveDuration(t: TimeTriple): number | null {
  if (t.startedAt && t.endedAt) {
    const min = (t.endedAt.getTime() - t.startedAt.getTime()) / MS_PER_MIN;
    if (min < 0) throw new TimeCalcError('ended_before_started');
    return roundTo15(min);
  }
  return t.durationMin ?? null;
}
