/**
 * service-info HTTP ルート (O48): GET /api/hub/service-info。
 * 認証 = 全サービス共通シークレット HUB_SERVICE_INFO_SECRET (Authorization: Bearer)。ユーザー ctx 非依存。
 * 秘密の欠落/不一致/env 未設定はすべて 401 (fail-safe)。値はモジュールレベルでキャッシュ (db を捕捉しない)。
 * spec-review R1: time-budget に ApiResult は無いためローカル最小型 RouteResult を返す。
 * 設計: docs/_shared/service-info/002__shared_service-info_PLAN.md
 */
import type { PgDatabase } from 'drizzle-orm/pg-core';
import { collectServiceInfo, type ServiceInfo } from './collect';

export const SERVICE_INFO_PATH = '/api/hub/service-info';

export interface RouteResult {
  status: number;
  body: unknown;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDb = PgDatabase<any, any, any>;

let cache: { value: ServiceInfo; at: number } | null = null;

/** テスト用: モジュールキャッシュをクリア。 */
export function __resetServiceInfoCache(): void {
  cache = null;
}

/**
 * GET /api/hub/service-info を処理。対象 path/method 以外は null (呼び出し側で次分岐)。
 * 秘密・PII はレスポンスに含めない。
 */
export async function handleHubServiceInfo(opts: {
  method: string;
  path: string;
  authHeader: string | undefined;
  db: AnyDb;
  expectedSecret: string | undefined;
  cacheMs?: number;
  now?: () => number;
}): Promise<RouteResult | null> {
  if (opts.path !== SERVICE_INFO_PATH || opts.method !== 'GET') return null;

  const token = opts.authHeader?.replace(/^Bearer\s+/i, '');
  if (!opts.expectedSecret || token !== opts.expectedSecret) {
    return { status: 401, body: { error: 'unauthorized' } };
  }

  const now = opts.now ?? (() => Date.now());
  const cacheMs = opts.cacheMs ?? 60_000;
  const t = now();
  if (cache && t - cache.at < cacheMs) return { status: 200, body: cache.value };

  const value = await collectServiceInfo(opts.db);
  cache = { value, at: t };
  return { status: 200, body: value };
}
