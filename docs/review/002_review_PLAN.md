# review 実装計画書

> **入力**: ./001_review_SPEC.md, ../concept.md §1.4 / §4.3
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| api/review/index.ts | 期間集計(perActivity=aggregateByActivity(from,to) 共用 R3 + overall) | db, auth, zod | 100 |
| src/features/review/ReviewDashboard.tsx | 振り返り画面(期間選択 + サマリ + グラフ) | TanStack Query, Recharts | 160 |
| src/features/review/PeriodPicker.tsx | 今週/今月/カスタム | — | 70 |
| src/features/review/ActivityBars.tsx | 活動別 横棒(長さ=時間, 色=ムード) | Recharts, _shared/types | 100 |
| src/features/review/SummaryCard.tsx | 期間サマリ(総時間, 平均ムード) | _shared/types | 50 |
| src/features/review/EmptyState.tsx | 記録ゼロ時(自作SVG) | design-system | 40 |
| src/features/review/useReview.ts | 集計取得フック | TanStack Query | 50 |

## 2. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): 集計 API(GROUP BY)
- perActivity(SUM/AVG/COUNT)+ overall。期間フィルタ。withOwner。
### Phase 2: PeriodPicker + SummaryCard + データ取得
### Phase 3: ActivityBars(Recharts、横棒 長さ=時間/色=ムード平均)+ EmptyState
### Phase 4: ReviewDashboard 統合

## 3. 依存関係順序
```
api/review → useReview → PeriodPicker/SummaryCard → ActivityBars/EmptyState → ReviewDashboard
```

## 4. 既存ファイルへの影響
- ホーム/ナビに振り返りタブ。

## 5. 横断フォルダへの追加・変更
- _shared/types valueToMood(平均→ムード色)。

## 6. リスク・注意点
- 集計クエリは GROUP BY 1 発(N+1 回避)。
- 可視化形は [論点-009](横棒主案)、/flow:design 視覚レビューで確定。
- 空状態を必ず用意(記録ゼロで崩れない)。

## 7. 完了の定義(DoD)
- [ ] 集計 API green + owner-check
- [ ] 期間フィルタ + 活動別横棒 + サマリ + 空状態
- [ ] E2E(記録あり→振り返り表示)green

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
