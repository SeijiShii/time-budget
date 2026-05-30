# AI_LOG セッション D20260530_005 — /flow:release

**実行日時**: 2026-05-30 (+09:00)
**コマンド**: /flow:release（/flow:auto P4.7 Release gate から）
**状態**: pause（Phase 1 = Class C ドメイン決定待ち）
**含まれる decision**: D20260530-016

## 主要決定サマリ
- Phase 1.0 live 判定: SoT① .env.production.local = CLERK/STRIPE とも sk_test_*** → **test モード（live 未化）**。
- Phase 1 の意味（§1.0b・便宜DEV→本番一本化）: 現在 test デプロイ済 → 残 = test→live 差し替え。
- 順序制約（§3.1 CF-005）: Clerk production instance は本番ドメイン必須 → **ドメイン決定が全 live 化の上流**。
- 残作業すべて Class C/B（実キー取得・値貼り・実課金・デプロイ）= ユーザー操作必須 → 最初の 1 問 = ドメイン（論点-002）で pause。

## Decisions
```
- id: D20260530-016
  timestamp: 2026-05-30T10:30:00+09:00
  command: /flow:release
  phase: Phase 1.0 live判定 → Class C pause
  question: live化の起点アクション
  chosen: "ドメイン決定（論点-002, Class C）を最初の1問として提示し pause"
  chosen_type: explicit-choice
  depends_on: [D20260530-015]
  context: "test モード確定。Clerk production=本番ドメイン前提(CF-005)ゆえドメインが live化の上流。deploy方法=scripts/deploy-prod.sh(vercel --prebuilt)検出済。"
```

## 追記 (Phase 3.2 ドメイン)
- サブドメイン確定: time-budget.givers.work（既存ドメイン givers.work / DNS=ConoHa）。
- vercel domains add 完了。ConoHa に CNAME 設定済（権威 dig: 474078b96be8b870.vercel-dns-017.com. = project-specific CNAME、CF-20260528-028 で正常）。
- Vercel 検証状態の確認は §1.5.11 システム高負荷で timeout、pause。DNS 伝播 + Vercel 自動検証を待つ。
- ⚠️ 運用注意: DATABASE_URL 実値を一度チャットに表示してしまった（sed マスク regex の漏れ、git 非混入）。要否でユーザーが Neon パスワードローテーション可。
- 次（環境安定後）: ① vercel domains inspect で Valid 確認 → ② Clerk production instance 作成（本番ドメイン CNAME 設定）+ live キー → ③ Stripe live キー → ④ deploy-prod.sh 再デプロイ → ⑤ 実課金疎通(B-4) → ⑥ promote。
