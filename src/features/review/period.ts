/** 期間レンジ計算(純関数)。YYYY-MM-DD を返す。 */
export type PeriodKey = 'week' | 'month';

const fmt = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** 月初〜月末。 */
export function monthRange(ref: Date): { from: string; to: string } {
  const from = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const to = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
  return { from: fmt(from), to: fmt(to) };
}

/** 月曜始まりの週(月〜日)。 */
export function weekRange(ref: Date): { from: string; to: string } {
  const day = ref.getDay(); // 0=Sun
  const diffToMon = (day + 6) % 7;
  const mon = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  return { from: fmt(mon), to: fmt(sun) };
}

export function rangeFor(key: PeriodKey, ref: Date): { from: string; to: string } {
  return key === 'week' ? weekRange(ref) : monthRange(ref);
}
