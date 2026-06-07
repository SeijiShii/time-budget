# _shared/service-info 機能仕様書

> **役割**: service-hub 連携用の標準 service-info エンドポイント (O48 v2) を提供する横断基盤。
> **タグ**: cross-cutting, analytics
> **最終更新**: 2026-06-08
> **入力アーティファクト**: `../../concept.md`, `./README.md`, perspectives O48 / O49, `db/schema.ts`

---

## 1. 提供インターフェース (cross-cutting のため UC を IF に置換)

### IF 1: `GET /api/hub/service-info`（HUB pull）
- **トリガー**: service-hub が定期 pull（push しない）。
- **前提**: リクエストヘッダに `Authorization: Bearer <HUB_SERVICE_INFO_SECRET>`。ユーザー ctx 非依存。
- **入力**: なし（ヘッダのみ）。
- **処理ステップ**:
  1. メソッド/パス確認（`GET` + `/api/hub/service-info` 以外は 404/405）。
  2. `Authorization: Bearer` トークンを env `HUB_SERVICE_INFO_SECRET` と定数比較。env 未設定 or 不一致 or 欠落はすべて **401（fail-safe）**。
  3. モジュールレベルキャッシュ（既定 60s）有効なら即返す。
  4. `collectServiceInfo(db)` で集計 → キャッシュ → 200 返却。
- **出力**: O48 v2 JSON（§2.1）。**秘密・PII を含めない**。
- **例外**: 認証失敗=401、内部例外=500（メッセージは出さない）。

## 2. 入出力

### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | `/api/hub/service-info` | （ヘッダのみ） | `ServiceInfo`（200）/ `{error:"unauthorized"}`（401） | `HUB_SERVICE_INFO_SECRET`（Bearer） |

**レスポンス型（O48 v2、`schemaVersion=2`）**:
```ts
interface Metric { key: string; value: number; unit?: string }
interface ServiceInfo {
  schemaVersion: 2;
  service: 'time-budget';
  status: 'ok' | 'degraded' | 'down';
  version?: string;                 // <!-- spec-review R2: optional。runtime で package.json を読まずビルド定数 or 省略（P14 責務/ビルド境界）。 -->
  // ↑ ビルド時定数 or 省略（Vercel 関数で package.json runtime 読みは避ける）
  iconUrl?: string;                 // https://time-budget.givers.work/favicon.svg
  metrics: Metric[];
  generatedAt: string;              // ISO 8601
  extra?: Record<string, unknown>;  // 将来拡張
}
```

### 2.2 画面入力
該当なし（UI 無し）。

### 2.3 副作用
- DB 書き込み: **なし**（読み取り集計のみ）。
- 外部呼び出し: なし。
- 通知 / イベント発火: なし。

## 3. データモデル

### 3.1 新規エンティティ
**なし**（新規テーブル追加不要）。既存 `activities` / `time_entries` / `cost_log` の集計のみ。

### 3.2 集計する既存エンティティ
| エンティティ | 集計内容 | metric key |
|---|---|---|
| time_entries | 直近30日に記録を持つ distinct user_id | `mau`（unit=users） |
| time_entries | 全件数 | `total_entries`（unit=entries） |
| time_entries | 直近24h の件数 | `entries_24h`（unit=entries） |
| activities | archived_at IS NULL の件数 | `total_activities`（unit=activities） |
| cost_log | `metric LIKE 'tip:%'` の件数 | `tip_count`（unit=tips） |
| cost_log | tip_count × 100（¥100/tip, concept §1.1 #5） | `tip_total_yen`（unit=jpy） |

> PII 非含: user_id は count(distinct) にのみ使い、値自体は返さない（SEC-003）。

## 4. バリデーション + エラーケース

### 4.1 バリデーション
| 対象 | ルール | 応答 |
|---|---|---|
| メソッド | GET のみ | 405 `method_not_allowed` |
| パス | `/api/hub/service-info` のみ | （Vercel ルーティングで分離、他は別関数） |
| Authorization | `Bearer <secret>` 一致 | 不一致/欠落=401 |

### 4.2 エラーケース
| ID | 条件 | HTTP | 表示 | ログ |
|---|---|---|---|---|
| E1 | `HUB_SERVICE_INFO_SECRET` env 未設定 | 401 | `{error:"unauthorized"}` | warn |
| E2 | トークン欠落/不一致 | 401 | `{error:"unauthorized"}` | （ログ最小、列挙攻撃に情報を与えない） |
| E3 | DB 集計失敗 | 500 | `{error:"internal"}` | error（詳細はサーバログのみ） |
| E4 | status 判定で部分劣化（一部集計失敗を catch して 0 埋め） | 200 + `status:"degraded"` | — | warn |

## 5. 機能固有 NFR + 既存機能連携

### 5.1 機能固有 NFR
| 項目 | 目標値 | 根拠 |
|---|---|---|
| 応答時間 | < 500ms（キャッシュ hit 時 < 5ms） | HUB pull は軽量・低頻度。集計は単純 count/sum、60s キャッシュで DB 負荷を抑制 |
| キャッシュ TTL | 60s（モジュールレベル） | naze-bako 流儀に合わせる。db を捕捉しない（prod の per-request db でも stale 化しない） |
| 認証 | 共通シークレット定数時間比較相当 | 列挙攻撃耐性（O48） |

### 5.2 既存機能連携
| 連携先 | 種別 | 依存内容 |
|---|---|---|
| `_shared/db` | データ参照 | activities / time_entries / cost_log の集計 |
| `support`（tip-jar） | データ参照 | cost_log の `tip:*` から収益集計 |
| service-hub（外部 repo） | 契約 consumer | HUB が本エンドポイントを pull。新規 metric key は HUB 側追従が必要（CF-20260607-002） |

## 6. タグ別追加項目

### 6.6 ログ・分析（analytics）
- 露出メトリクスは §3.2 の 6 key。すべて集計値（PII 非含）。
- `status` 判定: 全集計成功=`ok`、一部集計を catch して 0 埋め=`degraded`、ハンドラ到達不能=HUB 側で `down` 扱い。

## 7. スコープ外（含まないもの）
- HUB への登録呼び出し / `services.toml` 追記（[D20260528-001]: 登録は HUB の Neon `services` に seiji が admin write）。
- メトリクス push（pull のみ）。
- PaaS API で取れる値（帯域 / DB ストレージ等は HUB が別途 pull）。
- 認証ユーザー別の指標（集計のみ）。

## 8. 未決事項（論点リスト）

現時点で論点なし (2026-06-08)。契約は O48 v2 で固定。`tip_total_yen` の HUB 側表示は consumer 追従 follow-up（AI_LOG D20260608_002 §並行情報、service-hub repo 起票事項）でありサービス側設計には影響しない。

## 9. 更新履歴
| 日付 | 変更概要 | 実行者 |
|---|---|---|
| 2026-06-08 | 初版作成（O48 v2 契約の実装設計） | /flow:feature |
