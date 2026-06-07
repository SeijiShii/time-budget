# 実装レポート: _shared/service-info

## 実装日時
2026-06-08 09:00 (JST)

## モード
feature

## 関連ドキュメント
- [001__shared_service-info_SPEC.md] - 仕様書 (O48 v2 契約)
- [002__shared_service-info_PLAN.md] - 実装計画書
- [003__shared_service-info_UNIT_TEST.md] - 単体テスト項目
- [905__shared_service-info_SPEC_REVIEW.md] - 設計レビュー (R1/R2 反映)
- [AI_LOG セッション](../../AI_LOG/D20260608_004_tdd__shared_service-info.md)

## 注意事項
本レポートのファイルパスは実装日時時点のもの。

## 変更一覧

### Phase 1: collect 集計ロジック
- `src/features/service-info/collect.ts` (新規, ~135行)
  - `collectServiceInfo(db, {now?})` → `ServiceInfo` (O48 v2)。
  - metrics: `mau` (time_entries 30日 distinct user_id) / `total_activities` (archived_at IS NULL) / `total_entries` / `entries_24h` / `tip_count` (cost_log provider=stripe & metric LIKE 'tip:%') / `tip_total_yen` (tip_count×100)。
  - 各 metric を個別 try/catch (`safe()`)、一部失敗で 0 埋め + `status='degraded'`。
  - 固定: `schemaVersion=2` / `service='time-budget'` / `iconUrl=.../favicon.svg` / `version=SERVICE_VERSION='0.1.0'` (R2: runtime で package.json 読まずビルド定数)。
  - PII 非含 (user_id は count(distinct) のみ)。

### Phase 2: route 認証 + キャッシュ
- `src/features/service-info/route.ts` (新規, ~60行)
  - `handleHubServiceInfo(opts)` → `RouteResult | null`。
  - path/method 不一致 → null (次分岐委譲)。Bearer トークンを `expectedSecret` と比較、欠落/不一致/env未設定 → 401 (fail-safe)。
  - モジュールレベルキャッシュ (既定 60s, `now` 注入可)、db を捕捉しない。`__resetServiceInfoCache()` をテスト用 export。
  - R1: time-budget に ApiResult 不在のためローカル最小型 `RouteResult{status,body}` を定義。

### Phase 3: Vercel entrypoint 配線
- `api/hub/service-info.ts` (新規, ~25行)
  - 既存 `allow(req,res,['GET'])` で method、`getDb()` 再利用。`requireUserId` は使わず env `HUB_SERVICE_INFO_SECRET` で保護。
  - `route.ts` を呼び status/body を流す。null は 404。
- `.env.example`: `HUB_SERVICE_INFO_SECRET=` 追記。

## 実装計画からの差分

| 項目 | 内容 |
|------|------|
| 計画にない追加変更 | なし |
| 計画から省略した変更 | なし |
| 想定外の問題と対処 | scalar ヘルパの型は drizzle クエリビルダを `unknown` 経由で受ける形に簡素化 (型摩擦回避)。test helper の `rows[0]` に non-null assertion (tsc strict)。 |

## PR Description

### タイトル
_shared/service-info: O48 v2 service-hub 連携エンドポイント実装

### 概要
service-hub が pull するアプリ層指標エンドポイント `GET /api/hub/service-info` を実装。共通シークレット認証で MAU・利用・収益 (tip) 指標を返す。新規テーブル追加なし、既存集計のみ。

### 変更内容
- collect.ts: 6 指標の集計 (PII 非含, degraded フォールバック)
- route.ts: Bearer 認証 + 60s キャッシュ (fail-safe 401)
- api/hub/service-info.ts: Vercel entrypoint (allow/getDb 再利用)
- .env.example: HUB_SERVICE_INFO_SECRET

### テスト
- 単体 16 件 (collect 9 / route 7) green。全スイート 91 件 green、tsc clean。
