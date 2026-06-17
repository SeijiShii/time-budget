import { createContext, useContext, useEffect, type ReactNode } from "react";
import { ClerkProvider, useAuth, useUser } from "@clerk/clerk-react";
import { setAuthTokenGetter } from "@/lib/api";
import { getGuestId, clearGuestId } from "./guest";

/** Clerk が有効化されているか (clerkKey の有無)。AuthControls の degrade 判定に使う。 */
const ClerkEnabledContext = createContext(false);
export const useClerkEnabled = () => useContext(ClerkEnabledContext);

/** Clerk の getToken を api クライアントへ橋渡し + サインイン時に linkGuest を発火。 */
function ClerkAuthSync({ children }: { children: ReactNode }) {
  const { getToken, isSignedIn } = useAuth();
  const { user } = useUser();

  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  useEffect(() => {
    // サインイン完了 → ゲストデータをアカウントへ引き継ぎ(spec-review R4)
    if (isSignedIn && user) {
      const guestId = getGuestId();
      fetch("/api/auth/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId }),
      })
        .then((r) => {
          if (r.ok) clearGuestId();
        })
        .catch(() => {});
    }
  }, [isSignedIn, user]);

  return <>{children}</>;
}

/**
 * Clerk キーがあれば認証を有効化、無ければゲストモードのみ(progressive auth)。
 */
export function AuthBridge({
  clerkKey,
  children,
}: {
  clerkKey?: string;
  children: ReactNode;
}) {
  if (!clerkKey)
    return (
      <ClerkEnabledContext.Provider value={false}>
        {children}
      </ClerkEnabledContext.Provider>
    );
  return (
    <ClerkEnabledContext.Provider value={true}>
      <ClerkProvider publishableKey={clerkKey}>
        <ClerkAuthSync>{children}</ClerkAuthSync>
      </ClerkProvider>
    </ClerkEnabledContext.Provider>
  );
}
