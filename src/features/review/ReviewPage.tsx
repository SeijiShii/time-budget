/**
 * 振り返りダッシュボード。期間フィルタ + 活動別 時間×ムード + サマリ + グラフ(Recharts)。
 * 集計 API(aggregateByActivity)配線は次反復。現状は空状態の骨組み。
 */
export function ReviewPage() {
  return (
    <div className="py-6">
      <h1 className="text-xl font-extrabold">ふりかえり</h1>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        活動ごとに、どれだけ時間を使い、それは良い時間だったかを見返せます。
      </p>
      <div className="mt-10 text-center text-sm text-[var(--color-ink-muted)]">
        まだ記録がありません。記録すると、ここに時間と気分のふりかえりが出ます。
      </div>
    </div>
  );
}
