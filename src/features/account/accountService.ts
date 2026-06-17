/**
 * account サービス層(db-injected、owner-scope)。アプリ内セルフサービス全データ削除。
 * 設計: docs/legal/revise_audit001_20260617_self-service-deletion/001_REVISE_SPEC.md
 * O12×O22: ゲストは運営側で本人特定不能のため、削除はアプリ内で履行可能にする。
 */
import { eq } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import { activities, timeEntries } from "../../../db/schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;

export interface PurgeResult {
  deletedEntries: number;
  deletedActivities: number;
}

/**
 * owner(userId) の全データを削除する。time_entries → activities の順で
 * owner-scoped DELETE(WHERE user_id)。他 owner のデータには一切影響しない(SEC-001 同原則)。
 *
 * ⚠️ 本番 DB は neon-http ドライバで `db.transaction` 非対応 (throw)。
 * よって逐次 DELETE で行う。原子性は (a) FK `ON DELETE CASCADE` で activities 削除が
 * entries を巻き取る + (b) 全 DELETE が owner-scoped で再実行べき等 (中断後の再削除で完了)
 * により実質担保される。pglite テストは transaction を通すため、テスト側で transaction を
 * 無効化して neon-http パリティを保つ (accountService.test.ts)。
 */
export async function purgeOwnerData(
  db: Db,
  userId: string,
): Promise<PurgeResult> {
  const entries = await db
    .delete(timeEntries)
    .where(eq(timeEntries.userId, userId))
    .returning();
  const acts = await db
    .delete(activities)
    .where(eq(activities.userId, userId))
    .returning();
  return { deletedEntries: entries.length, deletedActivities: acts.length };
}
