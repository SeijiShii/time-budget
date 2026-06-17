import { Link } from "react-router-dom";

/** フッタ常設導線(O55: legal を全画面から到達可能に)。 */
export function Footer() {
  return (
    <footer className="mt-8 border-t border-[var(--color-line)] px-4 py-6 text-center text-xs text-[var(--color-ink-muted)]">
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        <Link to="/settings" className="hover:text-[var(--color-primary)]">
          設定
        </Link>
        <Link to="/legal/privacy" className="hover:text-[var(--color-primary)]">
          プライバシーポリシー
        </Link>
        <Link to="/legal/terms" className="hover:text-[var(--color-primary)]">
          利用規約
        </Link>
        <Link
          to="/legal/specified-commercial-transactions"
          className="hover:text-[var(--color-primary)]"
        >
          特定商取引法表記
        </Link>
      </nav>
      <p className="mt-3">時間の家計簿</p>
    </footer>
  );
}
