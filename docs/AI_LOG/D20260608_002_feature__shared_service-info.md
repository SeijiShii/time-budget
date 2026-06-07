# AI_LOG セッション D20260608_002 — /flow:feature _shared/service-info

**実行日時**: 2026-06-08 (+09:00)
**コマンド**: /flow:feature（/flow:auto P4.2/§3.0c drift shooting から dispatch）
**対象**: _shared/service-info（cross-cutting, 新規）
**状態**: 完了
**含まれる decision**: D20260608-002 〜 D20260608-005
**依存**: D20260608-001（/flow:auto, hub連携=実装する を確定）

## 主要決定サマリ
- target_type = cross-cutting（`_shared/service-info`、UI 無し、HUB が pull する HTTP 契約）。
- 契約は O48 v2（service-hub SoT、固定）→ Class C 入力ほぼ不要、auto-pick で設計確定。
- エンドポイント `GET /api/hub/service-info`、認証 = 共通シークレット `HUB_SERVICE_INFO_SECRET`（Bearer）、schemaVersion=2、iconUrl=`https://time-budget.givers.work/favicon.svg`。
- metrics[] = 既存テーブル（activities / time_entries / cost_log）から集計: mau / total_activities / total_entries / entries_24h / tip_count / **tip_total_yen（収益, ¥100×tip）**。
- 配線: file-per-endpoint（time-budget は catch-all 不採用）。`api/hub/service-info.ts`（auth+cache）+ `src/features/service-info/collect.ts`（集計, injectable db）。Vercel 関数数 9→10（Hobby 上限 12 内, O49 OK）。
- **CF-20260607-002 波及**: `tip_total_yen` 等の収益 metric key は producer 片側で完結しない → service-hub repo へ consumer 追従を tracked follow-up 起票（本セッション完了時, §並行情報）。

## Decisions
```
- id: D20260608-002
  timestamp: 2026-06-08T00:10:00+09:00
  command: /flow:feature
  phase: Step 2 target_type / タグ判定
  question: 対象性質タグ
  options: ["cross-cutting + analytics (recommended)", "feature"]
  recommended: "cross-cutting + analytics"
  chosen: "cross-cutting + analytics"
  chosen_type: auto-recommended
  context: "_shared/service-info は UI 無しの HTTP 契約。HUB pull の analytics 指標を露出。"
- id: D20260608-003
  timestamp: 2026-06-08T00:12:00+09:00
  command: /flow:feature
  phase: Step 3 SPEC Q3 データモデル / 露出指標
  question: service-info で公開する metrics[] の選定
  options: ["mau+total_activities+total_entries+entries_24h+tip_count+tip_total_yen (recommended)", "mau のみ最小"]
  recommended: "6 指標（MAU 必須 + 利用 + 収益）"
  chosen: "6 指標"
  chosen_type: auto-recommended
  context: "O48 は MAU 必須 + サービスしか知らない値を推奨。既存 schema で取れるのは activities/time_entries/cost_log(tip)。新規テーブル追加不要（PII 非含・集計値のみ, SEC-003）。"
- id: D20260608-004
  timestamp: 2026-06-08T00:14:00+09:00
  command: /flow:feature
  phase: Step 4 PLAN 配線
  question: エンドポイント配線方式
  options: ["file-per-endpoint api/hub/service-info.ts (recommended)", "catch-all api/[...path].ts へ統合"]
  recommended: "file-per-endpoint"
  chosen: "file-per-endpoint"
  chosen_type: auto-recommended
  context: "time-budget は既存 9 関数すべて file-per-endpoint。10 関数で Vercel Hobby 上限 12 内（O49）。naze-bako の catch-all とは構成が異なるため流儀に合わせる。"
- id: D20260608-005
  timestamp: 2026-06-08T00:16:00+09:00
  command: /flow:feature
  phase: Step 6 E2E（cross-cutting）
  question: cross-cutting だが E2E(004) を生成するか
  options: ["生成する=HTTP 統合テスト (recommended)", "スキップ"]
  recommended: "生成する"
  chosen: "生成する"
  chosen_type: auto-recommended
  context: "エンドポイントは HTTP で直接叩ける（curl + Bearer）。401/200/PII非含/schema 妥当性の統合テストが意味を持つ。"
```

## 並行情報（tracked follow-up）
- ⚠️ **service-hub repo へ consumer 追従起票（CF-20260607-002）**: time-budget が `tip_total_yen`（収益）/ `mau` を service-info で出すため、service-hub 側で (a) `_shared/types` の既知キー拡張、(b) ダッシュボード表示実装、(c) Neon `services` に time-budget を admin 登録（slug=time-budget, url=https://time-budget.givers.work, endpoint=/api/hub/service-info, iconUrl）が必要。producer 片側 PR で完了扱いにしない。
