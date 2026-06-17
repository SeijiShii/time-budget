import { useState } from "react";

/** 公開 URL (告知/シェア用)。concept §4.7 公開ドメイン。 */
export const APP_URL = "https://time-budget.givers.work";

/**
 * O31 / concept §4.8.2: ふりかえりサマリのシェア導線 (常設、最小形)。
 * navigator.share が使えれば OS シェアシート、無ければ URL+文をクリップボードへコピー。
 */
export function ShareButton({ summary }: { summary: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const text = `${summary}\n${APP_URL}`;
    const nav = typeof navigator !== "undefined" ? navigator : undefined;
    if (nav?.share) {
      try {
        await nav.share({ title: "時間の家計簿", text, url: APP_URL });
        return;
      } catch {
        // ユーザーキャンセル / 非対応 → コピーにフォールバック
      }
    }
    try {
      await nav?.clipboard?.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // クリップボード不可環境では無視 (シェアは任意機能)
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="rounded-full border border-[var(--color-line)] px-4 py-1.5 text-sm font-bold text-[var(--color-ink-muted)] hover:text-[var(--color-primary)]"
    >
      {copied ? "コピーしました" : "シェアする"}
    </button>
  );
}
