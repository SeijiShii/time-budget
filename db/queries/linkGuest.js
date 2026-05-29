/**
 * linkGuest — ゲスト userId のデータを新 userId へ付け替え(spec-review R4)。
 * 全サインイン完了フックで実行(support 固有でない)。トランザクションで原子的に。
 * 設計: docs/_shared/auth/001__shared_auth_SPEC.md
 */
import { eq } from 'drizzle-orm';
import { activities, timeEntries } from '../schema';
export async function linkGuest(
// eslint-disable-next-line @typescript-eslint/no-explicit-any
db, guestUserId, newUserId) {
    if (guestUserId === newUserId) {
        return { activitiesMoved: 0, entriesMoved: 0 };
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return db.transaction(async (tx) => {
        const a = await tx
            .update(activities)
            .set({ userId: newUserId })
            .where(eq(activities.userId, guestUserId))
            .returning({ id: activities.id });
        const e = await tx
            .update(timeEntries)
            .set({ userId: newUserId })
            .where(eq(timeEntries.userId, guestUserId))
            .returning({ id: timeEntries.id });
        return { activitiesMoved: a.length, entriesMoved: e.length };
    });
}
