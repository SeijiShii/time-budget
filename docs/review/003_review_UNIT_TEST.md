# review 単体テスト計画

> **入力**: ./001_review_SPEC.md, ./002_review_PLAN.md
> **最終更新**: 2026-05-29

## 1. テストケース一覧
### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| N1 | 集計 API | 今月、活動A(60分×2,mood +1,+1)/活動B(30分,mood -1) | A: total120,avgMood good / B: total30,avgMood bad / overall total150 |
| N2 | ActivityBars | perActivity | 横棒(長さ=時間,色=ムード平均) render |
| N3 | SummaryCard | overall | 総時間+平均ムード表情 |
| N4 | PeriodPicker | 今週選択 | from/to が今週範囲 |
### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| E1 | 集計 API | from>to | 400 |
| E2 | 集計 API | 他人データ | 含まれない(withOwner) |
| E3 | EmptyState | 記録ゼロ | 空状態表示(クラッシュしない) |
### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| B1 | avgMood | mood [+2,-2] 平均=0 | normal |
| B2 | 期間 | 単日(from=to) | その日のみ集計 |

## 2. Mock 方針
| 対象 | 方針 |
|---|---|
| DB | dev ブランチ(集計クエリ検証) |
| auth | mock |
| 時刻 | 固定(期間境界の再現) |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% | 分岐 | 70% |

## 4. 既存ユーティリティ依存
- _shared/types valueToMood, _shared/auth, _shared/db。

## 5. テスト実行環境
- vitest + @testing-library/react + dev DB。

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
