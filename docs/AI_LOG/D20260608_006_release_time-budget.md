# AI_LOG セッション D20260608_006 — /flow:release

**実行日時**: 2026-06-08 (+09:00)
**コマンド**: /flow:release（/flow:auto P4.7 Release gate から）
**状態**: 進行中（Class C/B = ユーザー操作の 1-decision pause を提示）
**含まれる decision**: D20260608-013〜
**依存**: D20260530-016（前回 release pause）, D20260608-012（release-pre audit PASS）

## 主要決定サマリ
- §1.0 live判定: prod env 7 vars 10d ago = test モード（前セッション SoT① sk_test_ 確認、未 live 化）。
- §1.0b 意味: 本フェーズ = live 化（test→live swap）+ service-info 本番反映。CF-009 = test モードに居座らない。
- domain: time-budget.givers.work 検証済・HTTP 200（本セッションで解消、前回 pause 解除）。
- 新規必要: HUB_SERVICE_INFO_SECRET（fleet 共通シークレット = service-hub と同値、seiji 保持）を prod env に追加 + 再デプロイ（service-info を本番反映）。
- canonical 依存順: domain ✓ → URL-bound 外部設定（Clerk production instance = 本番ドメイン要, now ready）→ deploy → promote。
- 残作業（全 Class C/B）: ① HUB_SERVICE_INFO_SECRET 設定 ② Clerk production instance + live キー ③ Stripe live キー ④ 再デプロイ ⑤ 実課金疎通(B-4) ⑥ promote。
- deploy 方式: scripts/deploy-prod.sh（--prebuilt Build Output API）+ sync-prod-env.sh + vercel-build.mjs 完備。

## Decisions
```
- id: D20260608-013
  timestamp: 2026-06-08T09:10:00+09:00
  command: /flow:release
  phase: Release gate 経路選択
  question: リリース経路（test 居座り vs フル live 化）
  chosen: "フル live 化を今進める（CF-009）"
  chosen_type: explicit-choice
  context: "domain 検証済 + service-info 実装済 + release-pre PASS。HUB secret + Clerk production + Stripe live を揃え 1 回で本番化 → 実課金疎通 → promote。"
- id: D20260608-014
  timestamp: 2026-06-08T09:12:00+09:00
  command: /flow:release
  phase: Phase 1 FILL 1-decision pause (Class C)
  question: live キーの収集
  chosen: ".env.production.local に live キー一式を配置してもらう（agent は prefix 検証のみ）→ 通知後 sync + redeploy"
  chosen_type: explicit-choice
  context: "Clerk production / Stripe live / HUB_SERVICE_INFO_SECRET は dashboard 操作 = ユーザー手番。auth は社会ログイン未配線で custom OAuth 不要。Clerk webhook なし。"
```

## live 化チェックリスト（ユーザー手番、`.env.production.local` に配置）
| key | 値 | 取得元 |
|---|---|---|
| HUB_SERVICE_INFO_SECRET | fleet 共通シークレット | service-hub 設定（naze-bako 等と同値） |
| CLERK_SECRET_KEY / VITE_CLERK_PUBLISHABLE_KEY | sk_live_ / pk_live_ | Clerk production instance（要 clerk.time-budget.givers.work DNS） |
| STRIPE_SECRET_KEY / VITE_STRIPE_PUBLISHABLE_KEY | sk_live_ / pk_live_ | Stripe live モード API keys |
| STRIPE_WEBHOOK_SECRET | whsec_ | Stripe live webhook（EP=https://time-budget.givers.work/api/support/webhook） |
| DATABASE_URL | （既存 prod 維持） | Neon main |

→ 配置通知後: agent が prefix 検証 → `scripts/sync-prod-env.sh` → `scripts/deploy-prod.sh`（--prebuilt, 関数数ガード）→ §3.4 スモーク（/api 非500 + authed 200 + webhook 疎通）→ 実課金1回(B-4) → promote 生成。

## 追記: live 化前に release blocker を 1 件修正（CF-20260607-001）
- **Stripe webhook の生 body 保持 fix**（commit `e9d1951`）。`vercel-build.mjs` が全関数に一律 `shouldAddHelpers:true` → Vercel ランチャが body 事前消費 → 署名検証が生バイト不一致で必ず 400 → 寄付が DB に無記録（naze-bako と同一の罠）。`scripts/vercel-fn-config.mjs`（RAW_BODY_ROUTES）+ webhook ハンドラを生 req/res 化で是正。webhook.func = `shouldAddHelpers:false` をビルド出力で実証。全 98 green / tsc clean / 関数 9。
- **webhook エンドポイント提示**: `https://time-budget.givers.work/api/support/webhook`（live 登録 + `checkout.session.completed`）。
- Clerk production DNS（ConoHa, 5 CNAME）: ユーザー追加中。VITE_STRIPE_PUBLISHABLE_KEY は未使用のため .env.example + prod env から削除（commit 含む）。
- [flow] release.md 学習: CF-20260608-001（webhook endpoint 必須提示, commit 9c09250）+ CF-20260608-002（raw-body 静的検出ガード, commit b3d479c）を flow-suite repo に適用済。time-budget は deploy-prod.sh ③.5 に guard 実装（commit d9572c5）。

## 追記: 本番 live デプロイ完了（Class B 承認済）
- live キー prefix 検証: CLERK sk_live_/pk_live_ / STRIPE sk_live_/whsec_ / HUB secret / DATABASE_URL すべて ✓、test キー残留 0。
- Clerk production DNS（5 CNAME）全解決 ✓。
- `bash scripts/deploy-prod.sh` 実行（Class B 明示承認）: sync(live) → build(raw-body guard pass) → deploy --prebuilt --prod → READY、aliased https://time-budget.givers.work。
- **post-deploy スモーク 6/6 green**: frontend 200 / O22 guest 200(activities,review) / O48 service-info 401(gate)+200(authed, metrics=mau/total_entries/tip_total_yen) / webhook raw-body bad-sig→400（本番で署名検証動作）。
- production-spec: 本番キー live 化済（CF-009 達成、test 居座り回避）。

## Decisions
```
- id: D20260608-015
  timestamp: 2026-06-08T12:50:00+09:00
  command: /flow:release
  phase: Phase 3 デプロイ（Class B）
  question: 本番 live デプロイ実行
  chosen: "実行（bash scripts/deploy-prod.sh）→ READY + smoke 6/6 green"
  chosen_type: explicit-choice
  context: "live キー全 prefix 検証 + Clerk DNS 全解決 + Class B 明示承認。raw-body guard pass。"
```

## 残（最終）
- **B-4 実課金疎通 1 回**: live サイトで ¥100 支援を 1 回 → webhook が donation を cost_log に記録するか（good-signature 経路の最終確認）= ユーザー操作。
- **promote**: 告知文生成（Class A, §4.7 public-facing, 告知 URL=https://time-budget.givers.work）。

