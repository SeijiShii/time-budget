import { getGuestId } from "@/features/auth/guest";
/** Clerk サインイン時のトークン取得関数(AuthBridge が設定)。未設定ならゲスト扱い。 */
let tokenGetter = null;
export function setAuthTokenGetter(fn) {
    tokenGetter = fn;
}
async function authHeaders() {
    const headers = {
        "Content-Type": "application/json",
        "x-guest-id": getGuestId(),
    };
    if (tokenGetter) {
        const t = await tokenGetter();
        if (t)
            headers["Authorization"] = `Bearer ${t}`;
    }
    return headers;
}
async function req(path, init) {
    const res = await fetch(path, {
        ...init,
        headers: { ...(await authHeaders()), ...(init?.headers ?? {}) },
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new ApiError(res.status, body.error ?? res.statusText);
    }
    return res.status === 204 ? undefined : (await res.json());
}
export class ApiError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = "ApiError";
    }
}
export const api = {
    listActivities: () => req("/api/activities"),
    createActivity: (name) => req("/api/activities", {
        method: "POST",
        body: JSON.stringify({ name }),
    }),
    createEntry: (activityId, v) => req("/api/entries", {
        method: "POST",
        body: JSON.stringify({
            activityId,
            durationMin: v.durationMin,
            mood: v.mood,
            loggedDate: v.loggedDate,
            startedAt: v.startedAt,
            endedAt: v.endedAt,
        }),
    }),
    getReview: (from, to) => req(`/api/review?from=${from}&to=${to}`),
    createSupportCheckout: () => req("/api/support/checkout", { method: "POST" }),
};
