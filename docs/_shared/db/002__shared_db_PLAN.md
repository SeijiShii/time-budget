# _shared/db 実装計画書

> **入力**: ./001__shared_db_SPEC.md, ../../concept.md §1.4 / §4.3
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC 見積 |
|---|---|---|---|
| db/schema.ts | Drizzle テーブル定義(activities/time_entries/cost_log) | drizzle-orm | 90 |
| db/client.ts | Neon 接続 + drizzle client | @neondatabase/serverless, drizzle | 25 |
| db/migrations/ | 生成マイグレーション | drizzle-kit | (生成) |
| drizzle.config.ts | drizzle-kit 設定 | — | 15 |
| db/queries/aggregateByActivity.ts | <!-- spec-review R3: activity/review 共通集計ヘルパ --> 活動別集計(SUM duration/AVG mood/COUNT/GROUP BY)。`(userId, {from?, to?})`、期間なし=全期間 | schema | 40 |

## 2. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): スキーマ定義 + 型
- schema.ts に 3 テーブル定義(CHECK 制約含む)。型 export。
- テスト: スキーマ型の整合 + CHECK 制約(mood 範囲 / duration 15倍数)を SQL レベルで検証。
### Phase 2: client + マイグレーション生成
- client.ts + drizzle.config.ts。`drizzle-kit generate` でマイグレーション。
### Phase 3.5: bootstrap(プロジェクト初期化と同時、O36)
- `npm install drizzle-orm @neondatabase/serverless drizzle-kit`、`.env.example` に DATABASE_URL。

## 3. 依存関係順序
```
schema.ts → client.ts → migrations
```

## 4. 既存ファイルへの影響
- なし(新規 PJ の基盤)。

## 5. 横断フォルダへの追加・変更
- _shared/types と Mood enum 値(-2..+2)を共有(types 側で enum、db 側で smallint)。

## 6. リスク・注意点
- CHECK 制約はマイグレーションに含める(Drizzle の `check()` or raw SQL)。
- ON DELETE CASCADE: 活動ハード削除時に記録も消える。MVP はアーカイブ(soft)主体だが FK 整合のため CASCADE。

## 7. 完了の定義(DoD)
- [ ] schema.ts で 3 テーブル + CHECK + index 定義
- [ ] マイグレーション生成 + dev DB 適用成功
- [ ] 型 export(activity / time_entry)
- [ ] 単体テスト green

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
