# 実装レポート: _shared/db

## 実装日時
2026-05-29 (JST)

## モード
feature (cross-cutting)

## 関連ドキュメント
- 001_SPEC / 002_PLAN / 003_UNIT_TEST
- AI_LOG: ../AI_LOG/D20260529_014_tdd_foundations.md

## 変更一覧
### Phase 1: schema.ts
- activities / time_entries / cost_log(Drizzle pg-core)。CHECK 制約(name 長さ / duration 15倍数 / mood -2..+2)、index(user+archived / user+date / user+activity)、FK(activity ON DELETE CASCADE)。
### Phase 2: client.ts + マイグレーション
- Neon + drizzle client(`createDb`)。`0000_init.sql` 生成(drizzle-kit、CHECK 含む)。drizzle.config.ts。
### 追加(spec-review R3): db/queries/aggregateByActivity.ts
- 活動別 SUM/AVG mood/COUNT 集計。activity(全期間)/review(期間)共用。記録ゼロ活動も 0 で返す。owner-scope(SEC-001)。

## 実装計画からの差分
| 項目 | 内容 |
|---|---|
| 追加 | aggregateByActivity(spec-review R3、当初は activity/review 各自実装予定だったが共通化)|
| 省略 | なし |

## PR Description
### タイトル
_shared/db: スキーマ + 集計ヘルパ + マイグレーション
### テスト
- pglite で 8 件(CHECK / SEC-001 / archive / ソート / 期間)green、typecheck clean
