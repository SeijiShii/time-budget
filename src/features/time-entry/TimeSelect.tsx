/**
 * 時刻選択（時 0-23 + 分 00/15/30/45 の 2 select）。
 * native `<input type="time">` を置換 — OS picker の「設定」ボタン見切れ/不自然ラベル/重なりを回避し、
 * 15分粒度を構造的に保証する（claim C20260608-001）。値は "HH:MM" | ""。
 */
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];
const pad = (n: number) => String(n).padStart(2, "0");

export function TimeSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [hhRaw, mmRaw] = value ? value.split(":") : ["", ""];
  const hh = hhRaw === "" ? "" : String(Number(hhRaw));
  const mm = mmRaw === "" ? "" : String(Number(mmRaw));

  const setHour = (h: string) =>
    onChange(h === "" ? "" : `${pad(Number(h))}:${mmRaw || "00"}`);
  const setMin = (m: string) =>
    onChange(m === "" ? (hhRaw ? `${hhRaw}:00` : "") : `${hhRaw || "00"}:${pad(Number(m))}`);

  const cls =
    "rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1";

  return (
    <fieldset className="flex flex-col text-xs text-[var(--color-ink-muted)]">
      <legend className="mb-1">{label}</legend>
      <div className="flex items-center gap-1">
        <select
          aria-label={`${label} 時`}
          value={hh}
          onChange={(e) => setHour(e.target.value)}
          className={cls}
        >
          <option value="">--</option>
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {pad(h)}
            </option>
          ))}
        </select>
        <span aria-hidden className="text-[var(--color-ink)]">
          :
        </span>
        <select
          aria-label={`${label} 分`}
          value={mm}
          onChange={(e) => setMin(e.target.value)}
          className={cls}
        >
          <option value="">--</option>
          {MINUTES.map((m) => (
            <option key={m} value={m}>
              {pad(m)}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}
