import { NavLink, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import {
  PrivacyPage,
  TermsPage,
  CommercialTransactionsPage,
} from "./features/legal/pages";
import { HomePage } from "./features/home/HomePage";
import { ReviewPage } from "./features/review/ReviewPage";
import { AccountPage } from "./features/account/AccountPage";
import { AuthControls } from "./features/auth/AuthControls";

function TopNav() {
  const cls = ({ isActive }: { isActive: boolean }) =>
    "rounded-full px-4 py-1.5 text-sm font-bold transition " +
    (isActive
      ? "bg-[var(--color-primary)] text-white"
      : "text-[var(--color-ink-muted)] hover:text-[var(--color-primary)]");
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-[var(--color-bg)]/90 px-4 py-3 backdrop-blur">
      <span className="text-lg font-extrabold text-[var(--color-primary)]">
        時間の家計簿
      </span>
      <div className="flex items-center gap-2">
        <nav className="flex gap-1">
          <NavLink to="/" className={cls} end>
            記録
          </NavLink>
          <NavLink to="/review" className={cls}>
            ふりかえり
          </NavLink>
        </nav>
        <AuthControls />
      </div>
    </header>
  );
}

export function App() {
  return (
    <div className="mx-auto flex min-h-full max-w-screen-sm flex-col">
      <TopNav />
      <main className="flex-1 px-4 pb-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/settings" element={<AccountPage />} />
          <Route path="/legal/privacy" element={<PrivacyPage />} />
          <Route path="/legal/terms" element={<TermsPage />} />
          <Route
            path="/legal/specified-commercial-transactions"
            element={<CommercialTransactionsPage />}
          />
          <Route
            path="*"
            element={
              <p className="py-16 text-center text-[var(--color-ink-muted)]">
                ページが見つかりません
              </p>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
