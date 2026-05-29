# support E2E テスト計画

> **入力**: ./001_support_SPEC.md, ../concept.md §1.1
> **最終更新**: 2026-05-29 / 実行は /flow:e2e

## 1. ユーザージャーニー
| シナリオ ID | 前提 | 操作 | 期待結果 |
|---|---|---|---|
| S-S1 (happy) | サインイン済 | 「作者を支援」→ checkout | Stripe Checkout へリダイレクト(mock では checkoutUrl 取得確認) |
| S-S2 | 匿名ゲスト | 「作者を支援」 | サインイン誘導 |
| S-S3 (O43) | 支援導線表示 | 画面確認 | 「100円」+「無料のまま」が CTA 前に明示 |
| S-S4 (O55) | 支援画面 | 特商法リンク | legal 特商法へ遷移 |
| S-S5 | webhook(mock) | completed event | success 表示 |

> 実課金疎通は release Phase 2 で B-4(1回まとめ確認)。E2E は mock/test モードで実 API call せず。

## 2. 環境要件
| 項目 | 要件 |
|---|---|
| ブラウザ | Chromium |
| 認証 | サインイン済テストユーザー + 匿名ゲスト両方 |
| Stripe | test モード or mock(実課金なし) |

## 3. データセットアップ
- Seed: テストユーザー。Cleanup: cost_log 削除。

## 5. レイアウト・ビジュアル検証
### 5.4 採用 Level
- Level 1 (snapshot): ✅(支援導線 + success)
- Level 2 (意味的): ✅(価格+対価が CTA より前、O43)— 要点 3 個
- Level 3 (AI Vision): ❌

## 6. 期待 KPI
| 指標 | 目標 |
|---|---|
| シナリオ成功率 | 100%(mock)|

## 7. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
