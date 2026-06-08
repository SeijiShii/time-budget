import { useMemo, useState } from "react";
import { MoodSelector } from "../mood/MoodSelector";
import { useSubmitGuard } from "@/components/ui/useSubmitGuard";
import { BlockingOverlay } from "@/components/ui/BlockingOverlay";
import { roundTo15, resolveDuration } from "@/lib/timeCalc";
import type { Mood } from "@/types/mood";

export interface EntryFormValues {
  durationMin: number;
  mood: Mood;
  loggedDate: string;
  startedAt: string | null;
  endedAt: string | null;
}

export interface EntryFormProps {
  activityName: string;
  /** 提案ムード(活動別平均、prefill)。 */
  suggestedMood?: Mood;
  defaultDate?: string;
  onSubmit: (values: EntryFormValues) => void;
  submitting?: boolean;
}

/** HH:MM(ローカル)→ その日の Date。空なら null。 */
function timeToDate(date: string, hhmm: string): Date | null {
  if (!hhmm) return null;
  return new Date(`${date}T${hhmm}:00`);
}

export function EntryForm({
  activityName,
  suggestedMood = "normal",
  defaultDate,
  onSubmit,
  submitting,
}: EntryFormProps) {
  const today = defaultDate ?? new Date().toISOString().slice(0, 10);
  const [loggedDate, setLoggedDate] = useState(today);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [durationInput, setDurationInput] = useState(30);
  const [mood, setMood] = useState<Mood>(suggestedMood);

  // 開始・終了が両方あれば duration は自動算出(read-only 表示、SPEC UC1-algo)
  const autoDuration = useMemo(() => {
    const s = timeToDate(loggedDate, start);
    const e = timeToDate(loggedDate, end);
    if (s && e) {
      const min = (e.getTime() - s.getTime()) / 60000;
      return min >= 0 ? roundTo15(min) : null;
    }
    return null;
  }, [loggedDate, start, end]);

  const effectiveDuration = autoDuration ?? durationInput;
  const invalid = start && end && autoDuration === null; // 終了<開始
  const { pending, run } = useSubmitGuard(); // O59: 二重押下ガード

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    const s = timeToDate(loggedDate, start);
    const en = timeToDate(loggedDate, end);
    const durationMin =
      resolveDuration({
        startedAt: s,
        endedAt: en,
        durationMin: durationInput,
      }) ?? durationInput;
    void run(() =>
      onSubmit({
        durationMin,
        mood,
        loggedDate,
        startedAt: s ? s.toISOString() : null,
        endedAt: en ? en.toISOString() : null,
      }),
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      aria-label={`${activityName} の記録`}
    >
      <h2 className="text-lg font-extrabold">{activityName}</h2>

      <div className="flex items-center gap-2">
        <label
          className="text-sm text-[var(--color-ink-muted)]"
          htmlFor="logged-date"
        >
          日付
        </label>
        <input
          id="logged-date"
          type="date"
          value={loggedDate}
          onChange={(e) => setLoggedDate(e.target.value)}
          className="rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1"
        />
      </div>

      <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-2">
        <label className="flex flex-col text-xs text-[var(--color-ink-muted)]">
          開始
          <input
            type="time"
            value={start}
            step={900}
            onChange={(e) => setStart(e.target.value)}
            className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1"
          />
        </label>
        <label className="flex flex-col text-xs text-[var(--color-ink-muted)]">
          終了
          <input
            type="time"
            value={end}
            step={900}
            onChange={(e) => setEnd(e.target.value)}
            className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1"
          />
        </label>
        <label className="flex flex-col text-xs text-[var(--color-ink-muted)]">
          経過(分)
          {autoDuration !== null ? (
            <span
              aria-label="経過時間(自動)"
              className="mt-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-2 py-1 text-[var(--color-ink)]"
            >
              {autoDuration}{" "}
              <span className="text-[10px] text-[var(--color-primary)]">
                自動
              </span>
            </span>
          ) : (
            <input
              type="number"
              min={15}
              step={15}
              value={durationInput}
              onChange={(e) =>
                setDurationInput(roundTo15(Number(e.target.value) || 15) || 15)
              }
              aria-label="経過時間(分)"
              className="mt-1 rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1"
            />
          )}
        </label>
      </fieldset>
      {invalid && (
        <p className="text-sm text-[var(--color-danger)]">終了は開始より後に</p>
      )}

      <div>
        <p className="mb-2 text-sm text-[var(--color-ink-muted)]">
          どんな気分だった?
        </p>
        <MoodSelector value={mood} onChange={setMood} />
      </div>

      <BlockingOverlay active={pending || !!submitting} label="記録中…">
        <button
          type="submit"
          disabled={submitting || pending || !!invalid}
          className="w-full rounded-[var(--radius)] bg-[var(--color-primary)] py-3 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {effectiveDuration}分を記録する
        </button>
      </BlockingOverlay>
    </form>
  );
}
