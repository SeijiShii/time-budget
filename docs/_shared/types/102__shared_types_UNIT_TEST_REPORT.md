# 単体テストレポート: _shared/types

## 実施日時
2026-05-29 (JST)

## テスト実行環境
- Node 22 / Vitest 2.1

## テスト結果(mood.test.ts)
| # | ケース | 結果 |
|---|---|---|
| N1 | MOOD_VALUE マッピング | ✅ |
| N2 | valueToMood(0)=normal | ✅ |
| N3 | valueToMood(1.2)=good | ✅ |
| E1 | 5→クランプ very_good | ✅ |
| E2 | -5→クランプ very_bad | ✅ |
| B1 | 1.5→very_good | ✅ |
| B2 | -1.5→very_bad | ✅ |
| B3 | 0.49→normal / 0.5→good | ✅ |
| - | NaN→normal | ✅ |
| - | MOODS 並び | ✅ |

## サマリー
| 項目 | 値 |
|---|---|
| 計画テスト数 | 9 |
| 追加 | 1 (NaN) |
| 合計 | 10 |
| 成功 | 10 |
| 成功率 | 100% |
