# legal 機能仕様書

> **役割**: 法務ページ(プライバシーポリシー / 利用規約 / 特定商取引法表記)+ フッタ導線。
> **タグ**: feature(静的中心), i18n(JA 主、将来 EN)
> **最終更新**: 2026-05-29
> **入力**: ../concept.md §9 法務 / §1.1 / design-system.md、O55(orphaned page 禁止)

## 1. 詳細 UC
### UC1: 法務ページ閲覧
- トリガー: フッタの「プライバシーポリシー / 利用規約 / 特商法表記」リンク。
- 処理: `/legal/privacy` `/legal/terms` `/legal/specified-commercial-transactions` を表示。
- 出力: 各ページの本文(静的、design-system トークン適用)。
### UC2: 支援(課金)前の特商法確認
- 支援画面(support)から特商法表記へのリンク(O43/O55 連携、課金近接導線)。

## 2. 入出力
### 2.1 ルート
| パス | 内容 |
|---|---|
| /legal/privacy | プライバシーポリシー |
| /legal/terms | 利用規約 |
| /legal/specified-commercial-transactions | 特商法表記 |
### 2.2 副作用
- なし(静的表示)。

## 3. データモデル
- なし(本文はコンポーネント内 or MD)。

## 4. バリデーション + エラーケース
| ID | 条件 | 表示 |
|---|---|---|
| E1 | 不明な /legal/* | 404 ページ |

## 5. NFR + 連携
- 全 route にフッタからの inbound link 必須(O55)。特商法は support 画面からも(O43)。
- 依存: design-system(レイアウト)。被依存: footer(全画面)、support。

## 6.4 i18n
- 文言は JA。i18n カタログに載せ将来 EN。法務本文は翻訳でなく各言語版を用意(将来)。

## 7. スコープ外
- Cookie ポリシー(cookieless のため不要)。GDPR consent banner(国内個人ツール、当面対象外)。

## 8. 未決事項
### [論点-008] 特商法 事業者情報の確定
- 影響範囲: §9.4, /legal/specified-commercial-transactions
- 問い: 販売事業者名 / 連絡先の記載(個人事業主の住所開示)
- 推奨: 「請求あれば遅滞なく開示」記載で住所省略(個人事業主の標準対応)。tip-jar 公開前に確定。
- 判断期限: release 前(tip-jar 有効化前)
- 担当: 本人

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
