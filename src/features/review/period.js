const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** 月初〜月末。 */
export function monthRange(ref) {
    const from = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const to = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
    return { from: fmt(from), to: fmt(to) };
}
/** 月曜始まりの週(月〜日)。 */
export function weekRange(ref) {
    const day = ref.getDay(); // 0=Sun
    const diffToMon = (day + 6) % 7;
    const mon = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - diffToMon);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    return { from: fmt(mon), to: fmt(sun) };
}
export function rangeFor(key, ref) {
    return key === 'week' ? weekRange(ref) : monthRange(ref);
}
