/**
 * support サービス層。tip-jar。要サインイン(ゲスト弾き)+ webhook 署名検証(SEC-005)+ cost_log 記録。
 * Stripe は PaymentProvider 経由(injectable)。設計: docs/support/001_support_SPEC.md
 */
import { eq, and } from 'drizzle-orm';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { costLog } from '../../../db/schema';
import { requireSignedIn } from '../auth/ownership';
import type { PaymentProvider } from './paymentProvider';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = PgDatabase<any, any, any>;

export async function createSupportCheckout(provider: PaymentProvider, userId: string): Promise<string> {
  requireSignedIn(userId); // 匿名ゲストは AuthRequiredError(E2)
  const session = await provider.createSupportCheckout(userId);
  return session.url;
}

/**
 * webhook を検証して completed なら cost_log 記録。署名不正は例外(処理しない、SEC-005)。
 * event id 冪等(重複 event は二重記録しない)。
 */
export async function handleSupportWebhook(
  db: Db,
  provider: PaymentProvider,
  payload: string,
  signature: string,
): Promise<{ recorded: boolean }> {
  const event = provider.verifyWebhook(payload, signature); // 失敗時 WebhookSignatureError
  if (event.type !== 'checkout.session.completed') return { recorded: false };

  // 冪等: 同一 event id を二重記録しない(metric に event id を保存)
  const existing = await db
    .select()
    .from(costLog)
    .where(and(eq(costLog.provider, 'stripe'), eq(costLog.metric, `tip:${event.id}`)))
    .limit(1);
  if (existing.length > 0) return { recorded: false };

  await db.insert(costLog).values({ provider: 'stripe', metric: `tip:${event.id}`, count: 1 });
  return { recorded: true };
}
