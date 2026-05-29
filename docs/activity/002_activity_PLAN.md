# activity 実装計画書

> **入力**: ./001_activity_SPEC.md, ../concept.md §1.4 / §4.3
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| api/activities/index.ts | GET(全期間 stats、_shared/db aggregateByActivity 共用 R3)/ POST | db, auth, zod | 110 |
| api/activities/[id].ts | PATCH(rename/archive) | db, auth, zod | 60 |
| src/features/activity/ActivityList.tsx | 活動カード一覧 | TanStack Query, design-system | 120 |
| src/features/activity/ActivityCard.tsx | カード(名前+総時間+平均ムード) | types | 70 |
| src/features/activity/NewActivityModal.tsx | 新規作成モーダル | — | 80 |
| src/features/activity/useActivities.ts | 取得/作成フック | TanStack Query | 60 |
| src/features/activity/activityApi.ts | API クライアント | services | 40 |

## 2. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): API(GET stats / POST)
- 集計クエリ(SUM duration, AVG mood, COUNT)+ withOwner。Zod 検証。
### Phase 2: 一覧 UI + 作成モーダル
- ActivityList + ActivityCard + NewActivityModal。提案ムードは valueToMood(avg)。
### Phase 3: アーカイブ(PATCH)

## 3. 依存関係順序
```
activityApi → useActivities → ActivityCard/List → NewActivityModal
api: index.ts(GET/POST) → [id].ts(PATCH)
```

## 4. 既存ファイルへの影響
- ルートにホーム/活動一覧。withOwner を API に適用。

## 5. 横断フォルダへの追加・変更
- _shared/db: 集計クエリ追加。_shared/types: ActivityWithStats。

## 6. リスク・注意点
- 集計クエリの N+1 回避(1 クエリで GROUP BY JOIN)。
- 平均ムードの丸めは valueToMood で review と一致。

## 7. 完了の定義(DoD)
- [ ] GET stats / POST / PATCH green + owner-check(他人404)
- [ ] 一覧 UI + 作成モーダル + アーカイブ
- [ ] E2E(作成→一覧表示)green

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
