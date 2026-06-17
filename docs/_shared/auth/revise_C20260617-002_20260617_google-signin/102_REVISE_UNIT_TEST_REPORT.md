# 単体テストレポート: _shared/auth サインイン UI (C20260617-002)

## 実施日時
2026-06-17 17:30 (JST)

## テスト結果
| # | テストケース | ファイル | 結果 |
|---|------------|---------|------|
| U1 | signed-out で「サインイン」ボタン描画 | AuthControls.test.tsx | ✅ |
| U1(full) | full variant で同期説明文 | AuthControls.test.tsx | ✅ |
| U2 | signed-in で UserButton 描画 | AuthControls.test.tsx | ✅ |
| U3 | clerk 未設定で degrade (空描画) | AuthControls.test.tsx | ✅ |
| (既存) | AccountPage 削除フロー 4 件 維持 | AccountPage.test.tsx | ✅ |

## 追加テストケース
| # | 対象 | テストケース | 追加理由 |
|---|------|------------|---------|
| U1-U3 | AuthControls | signed 状態別描画 + degrade | サインイン UI 分岐検証 |

## サマリー
| 項目 | 値 |
|------|-----|
| 追加 | 4 件 |
| 全スイート | 128 件 |
| 成功 | 128 / 失敗 0 / 成功率 100% |
| 備考 | 実 Google sign-in は release 実機 (本番 OAuth 設定後) で担保 |
