# activity 単体テスト計画

> **入力**: ./001_activity_SPEC.md, ./002_activity_PLAN.md
> **最終更新**: 2026-05-29

## 1. テストケース一覧
### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| N1 | POST /api/activities | name="ジョギング" | 作成、archived_at=null |
| N2 | GET stats | 記録3件ある活動 | totalMin=SUM, avgMood=valueToMood(AVG) |
| N3 | ActivityCard | ActivityWithStats | 名前+総時間+平均ムード表情 render |
| N4 | PATCH archive | id | archived_at set、一覧から消える |
### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| E1 | POST | name="" | 400 バリデーション |
| E2 | PATCH | 他人の id | 404(SEC-001) |
| E3 | GET | 未認証 | 匿名ゲストの活動のみ |
### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| B1 | name | 100 文字 / 101 文字 | OK / 400 |
| B2 | GET stats | 記録0件の活動 | totalMin=0, avgMood=normal(or null 表示) |

## 2. Mock 方針
| 対象 | 方針 |
|---|---|
| DB | dev ブランチ or pglite(集計クエリ検証) |
| auth | mock AuthProvider(userId 固定) |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% | 分岐 | 70% |

## 4. 既存ユーティリティ依存
- _shared/types valueToMood, _shared/auth withOwner, _shared/db。

## 5. テスト実行環境
- vitest + @testing-library/react + dev DB。

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
