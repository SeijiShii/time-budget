import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";
import { useClerkEnabled } from "./AuthBridge";

/**
 * サインイン/アカウント導線 (progressive auth、O22)。
 * - signed-out: 「サインイン」(Clerk modal、Google 等を含む)
 * - signed-in: UserButton (アバター/サインアウト)
 * Clerk 未設定 (clerkKey 無し) では何も描画しない (degrade)。
 * 設計: docs/_shared/auth/revise_C20260617-002_20260617_google-signin/001_REVISE_SPEC.md
 */
export function AuthControls({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const clerkEnabled = useClerkEnabled();
  if (!clerkEnabled) return null;

  return (
    <>
      <SignedOut>
        <div className={variant === "full" ? "flex flex-col gap-2" : "flex items-center"}>
          <SignInButton mode="modal">
            <button
              type="button"
              className="rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-bold text-white"
            >
              サインイン
            </button>
          </SignInButton>
          {variant === "full" && (
            <p className="text-sm text-[var(--color-ink-muted)]">
              サインインすると、複数の端末で記録を同期できます。
            </p>
          )}
        </div>
      </SignedOut>
      <SignedIn>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>
    </>
  );
}
