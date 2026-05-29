# _shared/db 単体テスト計画

> **入力**: ./001__shared_db_SPEC.md, ./002__shared_db_PLAN.md
> **最終更新**: 2026-05-29

## 1. テストケース一覧

### 1.1 正常系
| ID | 対象 | 入力 | 期待 |
|---|---|---|---|
| N1 | activities insert | 有効な name + user_id | 行作成、id 採番 |
| N2 | time_entries insert | duration=15, mood=0 | 行作成 |
| N3 | mood 範囲 | mood=2 / -2 | OK |
| N4 | 集計クエリ | user_id + logged_date 範囲 | SUM(duration)/AVG(mood) 返る |

### 1.2 異常系
| ID | 対象 | 失敗条件 | 期待 |
|---|---|---|---|
| E1 | duration_min CHECK | duration=10(15 非倍数) | 制約違反エラー |
| E2 | mood CHECK | mood=3 | 制約違反エラー |
| E3 | FK | 存在しない activity_id | FK 違反 |
| E4 | name 必須 | name=null | NOT NULL 違反 |

### 1.3 境界値
| ID | 対象 | 境界 | 期待 |
|---|---|---|---|
| B1 | duration | 15(最小有効) | OK |
| B2 | mood | -2 / +2(端) | OK、3/-3 は NG |
| B3 | name | 100 文字 / 空 | 100 OK、空 NG |

## 2. Mock 方針
| 対象 | 方針 | 理由 |
|---|---|---|
| Neon | テスト用 dev ブランチ or pglite/インメモリ Postgres | CHECK 制約は実 DB で検証 |
| 時刻 | 固定値注入 | created_at 再現性 |

## 3. カバレッジ目標
| 種別 | 目標 |
|---|---|
| 行 | 80% |
| 分岐 | 70% |

## 4. 既存ユーティリティ依存
- なし(基盤)。

## 5. テスト実行環境
- vitest + drizzle。CHECK 制約検証は実 Postgres(dev ブランチ or pglite)。

## 6. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
