# _shared/types 単体テスト計画

> **入力**: ./001__shared_types_SPEC.md, ./002__shared_types_PLAN.md
> **最終更新**: 2026-05-29

## 1. テストケース一覧
### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| N1 | MOOD_VALUE | very_good | +2 |
| N2 | valueToMood | 0 | normal |
| N3 | valueToMood | 1.2 | good(round) |
### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| E1 | valueToMood | 5(範囲外) | very_good にクランプ |
| E2 | valueToMood | -5 | very_bad にクランプ |
### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| B1 | valueToMood | 1.5 | very_good(round half up)※規則を実装と一致 |
| B2 | valueToMood | -1.5 | very_bad |
| B3 | valueToMood | 0.49 / 0.5 | normal / good |

## 2. Mock 方針
| 対象 | 方針 |
|---|---|
| なし(純関数) | mock 不要 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 90%(純ロジック、高め) |
| 分岐 | 85% |

## 4. 既存ユーティリティ依存
- なし。

## 5. テスト実行環境
- vitest(純関数、高速)。

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
