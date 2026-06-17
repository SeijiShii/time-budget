import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { rangeFor, type PeriodKey } from "./period";
import { MoodFace } from "../mood/MoodFace";
import { SupportButton } from "../support/SupportButton";
import { ShareButton } from "./ShareButton";
import { MOOD_LABEL_JA } from "@/types/mood";
import type { ActivityWithStats } from "@/types/models";

function fmtMin(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}時間${m > 0 ? `${m}分` : ""}` : `${m}分`;
}

function ActivityBar({ a, max }: { a: ActivityWithStats; max: number }) {
  const pct = max > 0 ? Math.max(4, (a.totalMin / max) * 100) : 0;
  return (
    <li className="flex items-center gap-3 py-2">
      <MoodFace mood={a.avgMood} size={28} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between text-sm">
          <span className="truncate font-bold">{a.name}</span>
          <span className="text-[var(--color-ink-muted)]">
            {fmtMin(a.totalMin)}
          </span>
        </div>
        <div className="mt-1 h-2.5 rounded-full bg-[var(--color-surface-alt)]">
          <div
            className="h-2.5 rounded-full"
            style={{
              width: `${pct}%`,
              background: `var(--mood-${a.avgMood.replace("_", "-")})`,
            }}
            aria-label={`${a.name} ${fmtMin(a.totalMin)} ムード平均 ${MOOD_LABEL_JA[a.avgMood]}`}
          />
        </div>
      </div>
    </li>
  );
}

export function ReviewPage() {
  const [period, setPeriod] = useState<PeriodKey>("month");
  const range = useMemo(() => rangeFor(period, new Date()), [period]);
  const { data, isLoading } = useQuery({
    queryKey: ["review", range.from, range.to],
    queryFn: () => api.getReview(range.from, range.to),
  });

  const max = data
    ? Math.max(0, ...data.perActivity.map((a) => a.totalMin))
    : 0;
  const hasData = !!data && data.overall.entryCount > 0;

  return (
    <div className="py-6">
      <h1 className="text-xl font-extrabold">ふりかえり</h1>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        活動ごとのふりかえり
      </p>

      <div role="tablist" aria-label="期間" className="mt-4 flex gap-2">
        {(["week", "month"] as PeriodKey[]).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={period === k}
            onClick={() => setPeriod(k)}
            className={
              "rounded-full px-4 py-1.5 text-sm font-bold " +
              (period === k
                ? "bg-[var(--color-primary)] text-white"
                : "bg-[var(--color-surface-alt)] text-[var(--color-ink-muted)]")
            }
          >
            {k === "week" ? "今週" : "今月"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="mt-8 text-sm text-[var(--color-ink-muted)]">
          読み込み中…
        </p>
      ) : !hasData ? (
        <div className="mt-12 text-center text-sm text-[var(--color-ink-muted)]">
          この期間の記録はありません。
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-alt)] p-4">
            <MoodFace mood={data!.overall.avgMood} size={44} />
            <div>
              <p className="text-2xl font-extrabold">
                {fmtMin(data!.overall.totalMin)}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)]">
                {data!.overall.entryCount}件 ・ 平均{" "}
                {MOOD_LABEL_JA[data!.overall.avgMood]}
              </p>
            </div>
          </div>
          <ul className="mt-4 divide-y divide-[var(--color-line)]">
            {data!.perActivity
              .filter((a) => a.entryCount > 0)
              .map((a) => (
                <ActivityBar key={a.id} a={a} max={max} />
              ))}
          </ul>
          <div className="mt-5 flex justify-center">
            <ShareButton
              summary={`${period === "week" ? "今週" : "今月"}は${fmtMin(data!.overall.totalMin)}記録しました。`}
            />
          </div>
        </>
      )}

      <SupportButton />
    </div>
  );
}
