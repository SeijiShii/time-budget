import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { clearGuestId } from "@/features/auth/guest";
import { AuthControls } from "@/features/auth/AuthControls";
import { SubmitButton } from "@/components/ui/SubmitButton";

/**
 * 設定画面。アプリ内セルフサービス削除導線(O12×O22)。
 * 「全データ削除」は二段確認(理解チェック → ガード付きボタン)で誤操作を防ぐ。
 * 成功後はゲスト id を破棄し、新しい空の状態へ完全リロードする。
 * 設計: docs/legal/revise_audit001_20260617_self-service-deletion/001_REVISE_SPEC.md
 */
export function AccountPage({
  onComplete = () => window.location.assign("/"),
}: {
  onComplete?: () => void;
}) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    try {
      await api.deleteAllData();
      clearGuestId(); // 次回 getGuestId で新規発番 → まっさらな状態
      onComplete();
    } catch {
      setError("削除できませんでした。時間をおいてもう一度お試しください。");
    }
  }

  return (
    <article className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/" className="text-sm text-[var(--color-primary)]">
        ← もどる
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-extrabold">設定</h1>

      <section className="mb-6 rounded-2xl border border-[var(--color-line)] p-5">
        <h2 className="text-lg font-bold">アカウント</h2>
        <div className="mt-3">
          <AuthControls variant="full" />
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-danger,#e5484d)]/40 bg-[var(--color-danger,#e5484d)]/5 p-5">
        <h2 className="text-lg font-bold text-[var(--color-danger,#e5484d)]">
          全データを削除
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink)]">
          あなたの活動と記録をすべて削除します。この操作は取り消せません。
          ゲスト利用時は運営側であなたを特定できないため、削除はこの画面からご自身で行ってください。
        </p>

        <label className="mt-4 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            すべてのデータが削除され、元に戻せないことを理解しました。
          </span>
        </label>

        <SubmitButton
          onSubmit={handleDelete}
          disabled={!acknowledged}
          overlayLabel="削除しています…"
          className="mt-4 rounded-full bg-[var(--color-danger,#e5484d)] px-5 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          全データを削除する
        </SubmitButton>

        {error && (
          <p
            role="alert"
            className="mt-3 text-sm text-[var(--color-danger,#e5484d)]"
          >
            {error}
          </p>
        )}
      </section>
    </article>
  );
}
