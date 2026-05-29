# 単体テストレポート: _shared/db

## 実施日時
2026-05-29 (JST)

## テスト実行環境
- Node 22 / Vitest 2.1 / @electric-sql/pglite(in-memory Postgres、no-key)

## テスト結果(aggregateByActivity.test.ts)
| # | ケース | 結果 |
|---|---|---|
| N1 | 活動別 SUM/AVG/COUNT(全期間) | ✅ |
| - | 期間フィルタで範囲外除外(review 用) | ✅ |
| B2 | 記録ゼロ活動 totalMin=0/avgMood=normal | ✅ |
| E2 | SEC-001 他ユーザー除外 | ✅ |
| - | アーカイブ済み除外 | ✅ |
| - | CHECK duration 非15倍数 拒否 | ✅ |
| - | CHECK mood 範囲外 拒否 | ✅ |
| - | 時間総計 降順ソート | ✅ |

## サマリー
| 項目 | 値 |
|---|---|
| 計画テスト数 | 8 |
| 追加 | 0 |
| 合計 | 8 |
| 成功 | 8 |
| 成功率 | 100% |
