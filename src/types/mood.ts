/**
 * Mood — 5段階のムード(時間の家計簿)。
 * 内部値 -2(とても残念) 〜 +2(とても良い)、0=普通。
 * 設計: docs/_shared/types/001__shared_types_SPEC.md, [論点-001] 解決(db smallint -2..+2)。
 */

export const MOODS = ['very_bad', 'bad', 'normal', 'good', 'very_good'] as const;
export type Mood = (typeof MOODS)[number];

/** Mood → 内部数値(-2..+2)。AVG(mood) 集計と一致。 */
export const MOOD_VALUE: Record<Mood, number> = {
  very_bad: -2,
  bad: -1,
  normal: 0,
  good: 1,
  very_good: 2,
};

/** 内部数値(-2..+2)→ Mood の逆引き(index = value + 2)。 */
const VALUE_INDEX: readonly Mood[] = ['very_bad', 'bad', 'normal', 'good', 'very_good'];

/** ラベル(JA、ソース言語)。EN は i18n カタログで別途。 */
export const MOOD_LABEL_JA: Record<Mood, string> = {
  very_bad: 'とても残念',
  bad: '残念',
  normal: '普通',
  good: '良い',
  very_good: 'とても良い',
};

/** design-system のムード色トークン名(--mood-*)。 */
export const MOOD_COLOR_VAR: Record<Mood, string> = {
  very_bad: '--mood-very-bad',
  bad: '--mood-bad',
  normal: '--mood-normal',
  good: '--mood-good',
  very_good: '--mood-very-good',
};

/** ムードのデフォルト(普通)。 */
export const DEFAULT_MOOD: Mood = 'normal';

/**
 * 平均値(小数、AVG(mood) 由来)を最寄りの Mood 段階へ変換する。
 * 丸めは **round half away from zero**(中間値は外側=絶対値が大きい方へ)。
 * 範囲外は -2/+2 にクランプ。NaN は normal。
 * (spec-review R1: timeCalc と整合する丸め規則。diverging scale のため両端が外側へ丸まる。)
 */
export function valueToMood(v: number): Mood {
  if (Number.isNaN(v)) return DEFAULT_MOOD;
  const rounded = v >= 0 ? Math.floor(v + 0.5) : Math.ceil(v - 0.5);
  const clamped = Math.max(-2, Math.min(2, rounded));
  return VALUE_INDEX[clamped + 2]!;
}
