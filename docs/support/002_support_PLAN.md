# support 実装計画書

> **入力**: ./001_support_SPEC.md, ../concept.md §1.4 / §6
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| api/support/checkout.ts | Stripe Checkout Session 作成 | stripe, auth | 70 |
| api/support/webhook.ts | 署名検証 + cost_log 記録 | stripe, db | 70 |
| src/features/support/SupportButton.tsx | 支援導線(O43 価格明示) | design-system | 70 |
| src/features/support/SupportSuccess.tsx | ありがとう表示 | — | 40 |
| src/features/support/supportApi.ts | checkout API クライアント | — | 30 |

## 2. 実装 Phase 分割(injectable, O35)
### Phase 1 (RED→GREEN→IMPROVE): Stripe interface + mock
- `PaymentProvider` interface(createCheckout / verifyWebhook)+ mock。webhook 署名検証ロジックを mock でテスト(SEC-005)。
### Phase 2: checkout API(要サインイン)+ SupportButton(O43 価格明示)
### Phase 3: webhook(署名検証 + cost_log)
### Phase 3.5: Stripe 実 SDK 統合(bootstrap, 最終)
- `npm install stripe`、実 Webhook 署名検証、`.env.example` に STRIPE キー(Secret はサーバーのみ SEC-004)。実キー FILL は release。

## 3. 依存関係順序
```
PaymentProvider(mock) → checkout API → SupportButton → webhook(署名検証) → Stripe 実統合
```

## 4. 既存ファイルへの影響
- 振り返り画面に控えめな支援導線。legal 特商法へのリンク(O43/O55)。

## 5. 横断フォルダへの追加・変更
- _shared/db: cost_log。_shared/auth: checkout は要サインイン。

## 6. リスク・注意点
- Webhook 署名検証を必ず通す(SEC-005)。raw body が必要(Vercel Function の body parser 設定注意)。
- Secret Key を VITE_ に置かない(SEC-004)。
- 実課金テストは release Phase で B-4(1回まとめ確認)。

## 7. 完了の定義(DoD)
- [ ] checkout(要サインイン)+ webhook 署名検証 green(mock)
- [ ] SupportButton に価格+対価明示(O43)
- [ ] 特商法リンク(O55)
- [ ] E2E(支援導線→checkout リダイレクト確認、実課金は mock)green

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
