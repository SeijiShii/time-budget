/**
 * service-info 集計 (O48 v2): service-hub が pull するアプリ層指標。
 * PII 非含 — 集計値 (count/sum) のみ返す (SEC-003)。user_id は count(distinct) にのみ使用。
 * 契約 SoT = service-hub 側。設計: docs/_shared/service-info/001__shared_service-info_SPEC.md
 */
import { and, gte, isNull, like, sql } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import { activities, costLog, timeEntries } from "../../../db/schema";

/** 自己申告メトリクス (集計値のみ、PII 非含)。 */
export interface Metric {
  key: string;
  value: number;
  unit?: string;
}

/** service-hub 連携 service-info 契約 (O48 v3 = + showcase summary)。 */
export interface ServiceInfo {
  schemaVersion: 3;
  service: "time-budget";
  /** showcase (givers.work) のサービス一覧に出す自己申告の短文紹介 (O38 一般向け)。 */
  summary: string;
  status: "ok" | "degraded" | "down";
  version?: string;
  iconUrl?: string;
  metrics: Metric[];
  generatedAt: string;
  extra?: Record<string, unknown>;
}

// spec-review R2: runtime で package.json を読まずビルド定数で持つ。
export const SERVICE_VERSION = "0.1.0";
// O48 v3 summary: concept §1 主要 UC から自己申告 (O38 一般向け、技術用語 NG)。
const SERVICE_SUMMARY =
  "やったこと・かかった時間・そのときの気分を記録して、活動ごとに何にどれだけ時間を使い、どんな気分だったかをふりかえれる、時間の家計簿アプリ。";
const ICON_URL = "https://time-budget.givers.work/favicon.svg";
const TIP_YEN = 100; // concept §1.1 #5: tip-jar は ¥100 固定
const MAU_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDb = PgDatabase<any, any, any>;

/** 1 行 1 列 (`{ c }`) の集計クエリを実行して数値を返す。 */
async function scalar(builder: unknown): Promise<number> {
  const rows = (await (builder as Promise<{ c: number }[]>)) ?? [];
  return rows[0]?.c ?? 0;
}

export interface CollectOpts {
  now?: Date;
}

/**
 * アプリ層指標を集計して ServiceInfo を返す。
 * 各メトリクスは個別に try/catch し、一部失敗時は 0 埋め + status='degraded' (部分劣化)。
 */
export async function collectServiceInfo(
  db: AnyDb,
  opts: CollectOpts = {},
): Promise<ServiceInfo> {
  const now = opts.now ?? new Date();
  const mauSince = new Date(now.getTime() - MAU_WINDOW_MS);
  const since24h = new Date(now.getTime() - DAY_MS);
  const failed: string[] = [];

  const safe = async (
    key: string,
    fn: () => Promise<number>,
  ): Promise<number> => {
    try {
      return await fn();
    } catch {
      failed.push(key);
      return 0;
    }
  };

  const mau = await safe("mau", () =>
    scalar(
      db
        .select({ c: sql<number>`count(distinct ${timeEntries.userId})::int` })
        .from(timeEntries)
        .where(gte(timeEntries.createdAt, mauSince)),
    ),
  );

  const totalEntries = await safe("total_entries", () =>
    scalar(db.select({ c: sql<number>`count(*)::int` }).from(timeEntries)),
  );

  const entries24h = await safe("entries_24h", () =>
    scalar(
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(timeEntries)
        .where(gte(timeEntries.createdAt, since24h)),
    ),
  );

  const totalActivities = await safe("total_activities", () =>
    scalar(
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(activities)
        .where(isNull(activities.archivedAt)),
    ),
  );

  const tipCount = await safe("tip_count", () =>
    scalar(
      db
        .select({ c: sql<number>`count(*)::int` })
        .from(costLog)
        .where(
          and(
            sql`${costLog.provider} = 'stripe'`,
            like(costLog.metric, "tip:%"),
          ),
        ),
    ),
  );

  const metrics: Metric[] = [
    { key: "mau", value: mau, unit: "users" },
    { key: "total_activities", value: totalActivities, unit: "activities" },
    { key: "total_entries", value: totalEntries, unit: "entries" },
    { key: "entries_24h", value: entries24h, unit: "entries" },
    { key: "tip_count", value: tipCount, unit: "tips" },
    { key: "tip_total_yen", value: tipCount * TIP_YEN, unit: "jpy" },
  ];

  return {
    schemaVersion: 3,
    service: "time-budget",
    summary: SERVICE_SUMMARY,
    status: failed.length > 0 ? "degraded" : "ok",
    version: SERVICE_VERSION,
    iconUrl: ICON_URL,
    metrics,
    generatedAt: now.toISOString(),
  };
}
