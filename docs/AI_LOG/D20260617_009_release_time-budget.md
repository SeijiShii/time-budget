# AI_LOG セッション D20260617_009 — /flow:release (本セッション改修の本番デプロイ)

**実行日時**: 2026-06-17 16:40 (+09:00)
**コマンド**: /flow:release (/flow:auto P4.7 Release gate)
**対象**: time-budget 全体
**実行者**: Claude (opus-4-8) + seiji
**状態**: 完了
**含まれる decision**: D20260617-020 〜 D20260617-022
**依存**: D20260617-019 (release-pre audit) / D20260608_006 (前回 release)

## 主要決定サマリ
| decision | 要約 | type |
|---|---|---|
| D20260617-020 | live 化判定 = 既に live 化済 (実 .env.production.local が全 live キー、SCENARIO §5 stale)。独自ドメインも紐付け済 | auto-recommended |
| D20260617-021 | deploy target = prod-direct (CF-20260617-003 microservice fleet model、target は尋ねない) | explicit-choice |
| D20260617-022 | 本番デプロイ実行 (Class B 明示確認 YES) → post-deploy スモーク green | explicit-choice |

## 生成・更新アーティファクト
- (デプロイ) HEAD 800c631 → 本番 https://time-budget.givers.work (live)
- docs/SCENARIO.md §5 (live 状態訂正 + デプロイ反映)

## live 化判定 (§1.0 SoT)
- ① `.env.production.local` (2026-06-08): CLERK sk_live_/pk_live_ + STRIPE sk_live_ + whsec_ + DATABASE_URL + HUB secret 全設定 → **live 化済**
- 独自ドメイン: time-budget.givers.work が Vercel CNAME (474078b96be8b870.vercel-dns-017.com) で解決 → 紐付け済
- SCENARIO §5 旧記述「test モード/DNS 未」は stale (2026-05-29) → 訂正 (CF-20260528-011: 実 env が SoT)

## デプロイ + post-deploy スモーク
- scripts/deploy-prod.sh: sync-prod-env → vercel-build (bundle) → handler 検証 OK → raw-body 整合 OK → vercel deploy --prebuilt --prod → READY + aliased time-budget.givers.work
- 関数数 10 < Hobby 上限 12 (新規 api/account 含む)
- スモーク: GET / =200 / GET /settings =200 / service-info =schemaVersion:3 + summary 存在 + status:ok
- 残 (Class B/人手): 削除フロー実機 1 周 (実データ削除のため任意) / Stripe webhook 疎通 (dashboard テストイベント、本セッション webhook 未変更=回帰リスク低)

## 学習・改善
- SCENARIO §5 のテキストが stale でも実 env (.env.production.local) prefix が SoT (CF-20260528-011 を実地検証)。
- microservice fleet = prod-direct 既定 (CF-20260617-003、target を尋ねない) を本セッションで適用。

## Decisions

```yaml
- id: D20260617-020
  timestamp: 2026-06-17T16:36:00+09:00
  command: /flow:release
  phase: §1.0 live 化判定
  question: live 化状態
  chosen: live 化済 (実 .env.production.local が全 live キー + 独自ドメイン紐付け済)。test→live swap 不要、残=再デプロイのみ
  chosen_type: auto-recommended
  context: SoT 順序 ① prefix 実 read で sk_live_/pk_live_ 検出。SCENARIO §5 の test-mode 記述は stale。
- id: D20260617-021
  timestamp: 2026-06-17T16:38:00+09:00
  command: /flow:release
  phase: §1.0c deploy target
  question: preview 先行か本番直行か
  chosen: prod-direct (target を尋ねない)
  chosen_type: explicit-choice
  context: seiji [flow]「マイクロサービスは本番のみ運用、開発環境スキップ」(CF-20260617-003)。§1.0c を既定 prod-direct に修正。
- id: D20260617-022
  timestamp: 2026-06-17T16:40:00+09:00
  command: /flow:release
  phase: §3.3 Class B + §3.4 スモーク
  question: 本番デプロイ実行
  chosen: 実行 (YES) → READY、post-deploy スモーク green (frontend 200 / settings 200 / service-info v3 summary)
  chosen_type: explicit-choice
  depends_on: [D20260617-019]
  context: deploy-prod.sh 全ガード通過 (handler bundle / raw-body 整合 / 関数 10<12)。aliased time-budget.givers.work。
```
