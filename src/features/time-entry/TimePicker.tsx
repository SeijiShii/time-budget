import { useEffect, useRef, useState } from "react";

/**
 * カスタム時刻ピッカー（claim C20260608-001）。
 * OS ネイティブ `<input type="time">` のダイアログはボタン見切れ/「設定」ラベルを
 * アプリ側で制御できないため、自前のポップオーバー（時スクロール列 + 15分列 + 常に見える「決定」）で置換。
 * クリアは picker を開かず ✕ ボタンで行う。値は "HH:MM" | ""。
 */
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];
const pad = (n: number) => String(n).padStart(2, "0");

export function TimePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [hStr, mStr] = value ? value.split(":") : ["", ""];
  const h = hStr === "" ? null : Number(hStr);
  const m = mStr === "" ? null : Number(mStr);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 時/分のどちらかを選ぶと即反映（未選択側は 0 既定）。15分粒度は構造保証。
  const pick = (nh: number | null, nm: number | null) =>
    onChange(`${pad(nh ?? h ?? 0)}:${pad(nm ?? m ?? 0)}`);

  const cellBtn = (active: boolean) =>
    `w-full rounded px-2 py-1 text-center text-sm ${
      active
        ? "bg-[var(--color-primary)] font-bold text-white"
        : "text-[var(--color-ink)] hover:bg-[var(--color-surface-alt)]"
    }`;

  return (
    <div ref={ref} className="relative flex flex-col text-xs text-[var(--color-ink-muted)]">
      <span className="mb-1">{label}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`${label}を選ぶ`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex-1 rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1 text-left text-sm text-[var(--color-ink)]"
        >
          {value || "時刻を選ぶ"}
        </button>
        {value && (
          <button
            type="button"
            aria-label={`${label}をクリア`}
            onClick={() => onChange("")}
            className="rounded-full px-2 py-1 text-base leading-none text-[var(--color-ink-muted)]"
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-label={`${label}の時刻選択`}
          className="absolute left-0 top-full z-20 mt-1 flex w-full flex-col gap-2 rounded-[var(--radius)] border border-[var(--color-line)] bg-[var(--color-surface)] p-2 shadow-lg"
        >
          <div className="flex gap-2">
            <ul className="max-h-40 flex-1 overflow-y-auto" aria-label="時">
              {HOURS.map((hh) => (
                <li key={hh}>
                  <button
                    type="button"
                    aria-pressed={h === hh}
                    onClick={() => pick(hh, null)}
                    className={cellBtn(h === hh)}
                  >
                    {pad(hh)}
                  </button>
                </li>
              ))}
            </ul>
            <ul className="max-h-40 flex-1 overflow-y-auto" aria-label="分">
              {MINUTES.map((mm) => (
                <li key={mm}>
                  <button
                    type="button"
                    aria-pressed={m === mm}
                    onClick={() => pick(null, mm)}
                    className={cellBtn(m === mm)}
                  >
                    {pad(mm)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-3 py-2 text-sm font-bold text-white"
          >
            決定
          </button>
        </div>
      )}
    </div>
  );
}
