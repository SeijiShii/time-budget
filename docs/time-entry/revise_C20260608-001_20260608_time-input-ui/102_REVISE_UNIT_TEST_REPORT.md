# 単体テストレポート: time-entry 時間入力UI改善 + O59 (REVISE)

## 実施日時
2026-06-08 13:17 (JST)

## テスト実行環境
- Vitest 2.1.9 / happy-dom（.tsx）+ @testing-library/react + user-event

## テスト結果
| # | テストケース | ファイル | 結果 |
|---|---|---|---|
| U-G1 | 同期2連打で fn 1回（ref ロック） | useSubmitGuard.test.tsx | ✅ |
| U-G2 | 実行中 pending=true→完了 false→再実行可 | 〃 | ✅ |
| U-G3 | reject でも pending false | 〃 | ✅ |
| U-S1 | 処理中2連打で onSubmit 1回 | SubmitButton.test.tsx | ✅ |
| U-O1 | 処理中 aria-busy overlay + disabled | 〃 | ✅ |
| U-S(disabled) | disabled 時 onSubmit 呼ばない | 〃 | ✅ |
| U-T1 | 時9分30 → 09:30 | TimeSelect.test.tsx | ✅ |
| U-T2 | value=14:15 で選択状態 | 〃 | ✅ |
| U-T3 | 分 options=00/15/30/45 のみ | 〃 | ✅ |
| U-T4 | 空で未選択 | 〃 | ✅ |
| U-T5 | 23:45/00:00 端も選択 | 〃 | ✅ |
| EF-1〜4 | 提案ムード/自動算出/経過のみ/終了<開始（TimeSelect 化に更新） | EntryForm.test.tsx | ✅ |
| EF-O59 | 記録する2連打で onSubmit 1回 | 〃 | ✅ |

## 追加テストケース
追加 19 件（O59 primitive 6 + TimeSelect 5 + EntryForm O59 1 + 既存4を TimeSelect 化更新 + service-info 既存等）。

## サマリー
| 項目 | 値 |
|---|---|
| 本改修の新規/更新テスト | 19件 |
| 合計（全スイート） | 110件 |
| 成功 | 110件 |
| 失敗 | 0件 |
| 成功率 | 100% |
| 型チェック | tsc --noEmit clean |

## 次（004 E2E / 視覚レビュー）
- 004_REVISE_E2E_TEST: モバイル幅で重なり0（L2）+「設定」非出現 + 2連打1件 → /flow:e2e。
- /flow:design --review-only: 重なり/見切れ解消の視覚確認 + 実機（O59 overlay）。
