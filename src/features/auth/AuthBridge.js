import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { useEffect } from 'react';
import { ClerkProvider, useAuth, useUser } from '@clerk/clerk-react';
import { setAuthTokenGetter } from '@/lib/api';
import { getGuestId, clearGuestId } from './guest';
/** Clerk の getToken を api クライアントへ橋渡し + サインイン時に linkGuest を発火。 */
function ClerkAuthSync({ children }) {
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
            fetch('/api/auth/link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ guestId }),
            })
                .then((r) => {
                if (r.ok)
                    clearGuestId();
            })
                .catch(() => { });
        }
    }, [isSignedIn, user]);
    return _jsx(_Fragment, { children: children });
}
/**
 * Clerk キーがあれば認証を有効化、無ければゲストモードのみ(progressive auth)。
 */
export function AuthBridge({ clerkKey, children }) {
    if (!clerkKey)
        return _jsx(_Fragment, { children: children });
    return (_jsx(ClerkProvider, { publishableKey: clerkKey, children: _jsx(ClerkAuthSync, { children: children }) }));
}
