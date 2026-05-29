/**
 * ホーム = 記録の入口。O41: 初見が「何のアプリか」分かるリード文を冒頭に。
 * 活動一覧 + 記録入力は activity / time-entry の実装で本ページに組み込む(次反復)。
 */
export function HomePage() {
  return (
    <div className="py-6">
      {/* O41 入口の「これは何？」リード文 */}
      <section className="rounded-[var(--radius-lg)] bg-[var(--color-surface-alt)] p-5">
        <h1 className="text-xl font-extrabold">やったことと気分を、記録しよう</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          時間の家計簿は、何に時間を使ったか・それが良い時間だったかを記録して、あとから振り返るアプリです。
          良い時間も残念な時間も、淡々と。
        </p>
      </section>

      {/* 記録フロー(activity 選択 + time-entry 入力)は次反復で本セクションに実装 */}
      <section className="mt-6" aria-label="記録">
        <p className="py-12 text-center text-sm text-[var(--color-ink-muted)]">
          記録機能を準備中です。
        </p>
      </section>
    </div>
  );
}
