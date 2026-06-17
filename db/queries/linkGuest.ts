/**
 * linkGuest — ゲスト userId のデータを新 userId へ付け替え(spec-review R4)。
 * 全サインイン完了フックで実行(support 固有でない)。
 *
 * ⚠️ 本番 DB は neon-http ドライバで `db.transaction` 非対応 (throw)。
 * よって逐次 UPDATE で行う。全 UPDATE が owner-scoped (WHERE user_id=guest) で
 * 再実行べき等 (中断後の再付け替えで残りが移る) のため原子性は実質担保される。
 * 設計: docs/_shared/auth/001__shared_auth_SPEC.md
 */
import { eq } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import { activities, timeEntries } from "../schema";

export interface LinkGuestResult {
  activitiesMoved: number;
  entriesMoved: number;
}

export async function linkGuest(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db: PgDatabase<any, any, any>,
  guestUserId: string,
  newUserId: string,
): Promise<LinkGuestResult> {
  if (guestUserId === newUserId) {
    return { activitiesMoved: 0, entriesMoved: 0 };
  }
  const a = await db
    .update(activities)
    .set({ userId: newUserId })
    .where(eq(activities.userId, guestUserId))
    .returning({ id: activities.id });
  const e = await db
    .update(timeEntries)
    .set({ userId: newUserId })
    .where(eq(timeEntries.userId, guestUserId))
    .returning({ id: timeEntries.id });
  return { activitiesMoved: a.length, entriesMoved: e.length };
}
