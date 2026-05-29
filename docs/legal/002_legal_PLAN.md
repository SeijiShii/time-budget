# legal 実装計画書

> **入力**: ./001_legal_SPEC.md, ../concept.md §1.4 / §9
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| src/features/legal/PrivacyPage.tsx | プライバシーポリシー本文 | design-system | 90 |
| src/features/legal/TermsPage.tsx | 利用規約本文 | — | 80 |
| src/features/legal/CommercialTransactionsPage.tsx | 特商法表記 | — | 70 |
| src/features/legal/LegalLayout.tsx | 共通レイアウト | — | 30 |
| src/components/Footer.tsx | フッタ導線(全画面、O55) | router | 40 |

## 2. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): 3 ページ + ルート + フッタ導線
- 各ページ表示 + フッタリンクから到達(O55 inbound link テスト)。

## 3. 依存関係順序
```
LegalLayout → 3 pages → Footer(導線)
```

## 4. 既存ファイルへの影響
- ルート定義に /legal/* 追加。全画面に Footer。

## 5. 横断フォルダへの追加・変更
- なし。

## 6. リスク・注意点
- 本文は法務確定前は下書き。[論点-008] 確定後に特商法を実値化(release 前)。

## 7. 完了の定義(DoD)
- [ ] 3 ページ表示 + フッタから到達(O55)
- [ ] support 画面から特商法リンク(O43)

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
