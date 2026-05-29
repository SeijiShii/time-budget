# support 単体テスト計画

> **入力**: ./001_support_SPEC.md, ./002_support_PLAN.md
> **最終更新**: 2026-05-29

## 1. テストケース一覧
### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| N1 | checkout API | サインイン済 | checkoutUrl 返却 |
| N2 | webhook | 有効署名 + completed | cost_log 記録、204 |
| N3 | SupportButton | render | 「100円で作者を支援」+ 「無料のまま」明示(O43) |
### 1.2 異常系(SEC-005 中核)
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| E1 | webhook | 署名不正 | 400、処理しない |
| E2 | checkout | 匿名(未サインイン) | 401 サインイン誘導 |
| E3 | checkout | Stripe API 失敗 | エラー表示、リトライ可 |
### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| B1 | webhook | 重複 event(冪等) | 二重記録しない(event id チェック) |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| Stripe | PaymentProvider interface mock(O35) | 実 API/実課金なしでテスト |
| DB | dev ブランチ | cost_log 検証 |
| auth | mock |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80%(webhook 署名検証は必須カバー) | 分岐 | 75% |

## 4. 既存ユーティリティ依存
- _shared/auth, _shared/db。

## 5. テスト実行環境
- vitest + Stripe mock。実課金は release で B-4。

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
