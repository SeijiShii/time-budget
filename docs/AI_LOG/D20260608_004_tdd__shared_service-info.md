# AI_LOG セッション D20260608_004 — /flow:tdd _shared/service-info

**実行日時**: 2026-06-08 (+09:00)
**コマンド**: /flow:tdd（/flow:auto P4 実装から dispatch）
**モード**: feature
**対象**: _shared/service-info
**状態**: 完了
**含まれる decision**: D20260608-009 〜 D20260608-011
**依存**: D20260608-002〜008（feature 設計 + spec-review）

## 主要決定サマリ
- 全 3 Phase を軽判定 → メイン直接 TDD（参照実装 naze-bako あり + 契約固定）。
- テスト環境 = PGlite + drizzle/pglite（既存 supportService/aggregateByActivity 流儀）。
- 実装: collect.ts（6 指標集計, degraded フォールバック, PII 非含）/ route.ts（Bearer 認証 + 60s キャッシュ, fail-safe 401, R1 ローカル RouteResult 型）/ api/hub/service-info.ts（allow/getDb 再利用）。
- `.env.example` に `HUB_SERVICE_INFO_SECRET` 追記。
- テスト: 単体 16 件（collect 9 / route 7）green。全スイート 91 件 green、tsc clean。回帰なし。
- Vercel 関数 9→10（Hobby 上限 12 内, O49）。

## Decisions
```
- id: D20260608-009
  timestamp: 2026-06-08T08:50:00+09:00
  command: /flow:tdd
  phase: Step 4 Phase 軽重判定
  question: 3 Phase の実装方式
  chosen: "全 Phase 軽（メイン直接 TDD）"
  chosen_type: auto-recommended
  context: "各 Phase ≤ 1-2 新規ファイル、契約固定（O48）+ naze-bako 参照実装あり。設計判断は spec-review で解決済。"
- id: D20260608-010
  timestamp: 2026-06-08T08:52:00+09:00
  command: /flow:tdd
  phase: Step 2 テスト環境
  question: db テストの方式
  chosen: "PGlite 埋め込み Postgres + drizzle/pglite"
  chosen_type: auto-recommended
  context: "既存 supportService.test.ts / aggregateByActivity.test.ts と同流儀。実 SQL で集計の正しさを検証。"
- id: D20260608-011
  timestamp: 2026-06-08T08:58:00+09:00
  command: /flow:tdd
  phase: Step 6 全テスト
  question: 全スイート回帰
  chosen: "91 件 全 green（17 ファイル）, tsc clean"
  chosen_type: auto-recommended
  context: "service-info 16 件追加。既存 75 件に影響なし。"
```

## 生成・更新
- 新規コード: src/features/service-info/{collect,route}.ts + {collect,route}.test.ts、api/hub/service-info.ts
- 更新: .env.example（HUB_SERVICE_INFO_SECRET）
- レポート: 101/102、INDEX（_shared/service-info + docs/INDEX）

## 次アクション（tracked follow-up）
- /flow:e2e は不要（cross-cutting・HTTP 統合は 004 計画、ローカル E2E は dev server + secret 必要 = release で実環境確認）。
- ⚠️ service-hub repo へ consumer 追従起票（CF-20260607-002）: tip_total_yen/mau の型拡張 + ダッシュボード表示 + Neon services への time-budget 登録（slug/url/endpoint/iconUrl）。
