# support 機能仕様書

> **役割**: 作者支援 tip-jar(Stripe Checkout、100円、いいね型)。プロダクトは完全無料維持。
> **タグ**: feature(支援はサインイン不要=ゲスト可、revise C20260529-001)
> **最終更新**: 2026-05-29
> **入力**: ../concept.md §1.1(UC5)/ §6 / §9.4 特商法、_shared/auth、legal、O43(価格透明性)

## 1. 詳細 UC

### UC1: 作者を支援する(concept §1.1 #5)
- トリガー: 振り返り画面等の控えめな「作者を支援」導線(押し付けない、強制なし)。
- 前提: **サインイン不要(ゲストでも支援可)**。領収メールは Stripe Checkout が収集。本人特定しないため**返金不可**を UI + 特商法で明示(revise C20260529-001、当初の要サインイン設計を変更)。
- 入力: 支援ボタン(100円固定)。
- 処理: POST /api/support/checkout → Stripe Checkout Session 作成 → リダイレクト。
- 出力: Stripe Checkout(100円)→ 完了で success URL → 「ありがとう」表示。
- **O43 価格透明性**: 導線・画面に「100円で作者を支援できます(プロダクトは無料のままです)」を CTA 前に明示。

### UC2: 決済完了 Webhook
- トリガー: Stripe `checkout.session.completed`。
- 処理: **署名検証(SEC-005)** → cost_log 記録(provider=stripe, metric=tip)。
- 出力: 204。

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| POST | /api/support/checkout | — | { checkoutUrl } | ゲスト/サインイン両可(x-guest-id) |
| POST | /api/support/webhook | Stripe event | 204 | 署名検証(認証不要、SEC-005) |
### 2.3 副作用
- Stripe Checkout Session 作成。Webhook で cost_log INSERT。

## 3. データモデル
- cost_log(_shared/db、provider=stripe, metric=tip, count=1)。tip 総額は Stripe ダッシュボードで把握(MVP は DB に金額保持しない)。

## 4. バリデーション + エラーケース
| ID | 条件 | 応答 |
|---|---|---|
| E1 | (削除)ゲストでも支援可 | — |
| E2 | Webhook 署名不正 | 400(SEC-005、処理しない) |
| E3 | Stripe API 失敗 | 「時間をおいて試してね」(リトライ可) |

## 5. 機能固有 NFR + 連携
- Webhook 署名検証必須(SEC-005)。Secret Key はサーバー env のみ(SEC-004、VITE_ 禁止)。
- 依存: _shared/auth(userId=ゲスト可), legal(特商法リンク O43/O55・返金不可明示), _shared/db(cost_log)。
- 完全無料維持: 支援しなくても全機能利用可(charter §2.2、人質グロースなし)。

## 6.1 認可(auth-required)
- checkout はゲスト可(本人特定なし=返金不可)。webhook は署名検証で認証代替。

## 7. スコープ外
- サブスク / 複数金額 / 定期支援(MVP は 100円単発のみ)。
- 領収書発行(MVP 外、Stripe レシートで代替)。

## 8. 未決事項
- 現時点で論点なし(2026-05-29)。特商法事業者情報は legal [論点-008] に集約(release 前確定)。

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
