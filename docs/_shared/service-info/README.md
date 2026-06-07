# _shared/service-info — service-hub 連携エンドポイント (O48)

> **役割**: 内部ダッシュボード **service-hub** が pull するアプリ層指標契約 `GET /api/hub/service-info` を提供する横断基盤。
> **タグ**: cross-cutting, analytics
> **契約 SoT**: service-hub 側（O48 v2 = favicon-projection, 2026-05-28）。本サービスはそれを**実装**するのみ。

## 概要

連発するマイクロサービス群（givers.work ファミリ）の稼働/利用/コスト/収益を一括把握する内部ダッシュボード service-hub が、各サービスの **アプリ層指標**（PaaS API では取れない MAU / 機能利用 / 収益 等）を **pull** で集約する。time-budget は HUB 共通シークレットで保護した service-info エンドポイントを公開し、受け身で応答する（push しない）。

- エンドポイント: `GET /api/hub/service-info`
- 認証: 全サービス共通シークレット `HUB_SERVICE_INFO_SECRET`（`Authorization: Bearer`、読み取り専用、公開ヘルスと分離）
- レスポンス: O48 v2 スキーマ（`schemaVersion=2`, `iconUrl` 含む）
- PII 非含（集計値のみ, SEC-003）

## 依存
- `_shared/db`（activities / time_entries / cost_log の集計）

## 関連
- 設計: `001__shared_service-info_SPEC.md` 〜 `004__shared_service-info_E2E_TEST.md`
- 観点 SoT: perspectives O48 / O49（Vercel 関数上限）
- consumer 追従: service-hub repo（CF-20260607-002, AI_LOG D20260608_002 §並行情報）
