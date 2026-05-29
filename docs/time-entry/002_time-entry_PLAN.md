# time-entry 実装計画書

> **入力**: ./001_time-entry_SPEC.md, ../concept.md §1.4
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| src/lib/timeCalc.ts | 開始/終了/経過の相互算出 + 15分丸め(純関数) | _shared/types | 90 |
| api/entries/index.ts | GET / POST | db, auth, zod | 110 |
| api/entries/[id].ts | PATCH / DELETE | db, auth, zod | 70 |
| src/features/time-entry/EntryForm.tsx | 記録入力(3項目 + ムード) | timeCalc, MoodSelector | 180 |
| src/features/time-entry/TimeFields.tsx | 開始/終了/経過 3 フィールド(自動算出 UI) | timeCalc | 110 |
| src/features/time-entry/MoodSelector.tsx | 5段階ムード選択(自作SVG表情) | _shared/types, design-system | 90 |
| src/features/time-entry/useEntries.ts | 取得/作成/更新/削除フック | TanStack Query | 70 |
| src/features/time-entry/entryApi.ts | API クライアント | — | 50 |

## 2. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): timeCalc 純関数(最重要)
- 3 パターンの算出(started+ended→duration / started+duration→ended / ended+duration→started)+ 15分丸め + 負値ガード。**テスト厚め**。
### Phase 2: API(POST/GET + Zod + withOwner)
### Phase 3: MoodSelector(5表情、提案ムード prefill)
### Phase 4: EntryForm + TimeFields(自動算出 UI、最後に編集した2つ優先)
### Phase 5: PATCH/DELETE + 編集 UI

## 3. 依存関係順序
```
timeCalc → entryApi → useEntries → MoodSelector → TimeFields → EntryForm
api: index.ts → [id].ts
```

## 4. 既存ファイルへの影響
- activity 選択 → EntryForm へ activity_id + 提案ムード受け渡し。

## 5. 横断フォルダへの追加・変更
- _shared/types: Mood(MoodSelector で使用)。

## 6. リスク・注意点
- timeCalc の「最後に編集した2つ優先」ロジックは UI 状態管理が肝。helper は純関数に保ち、どの2つを使うかは UI が決める。
- 15分丸めの方向(round/floor)を SPEC と一致(round = 最寄り)。
- タイムゾーン: started/ended は timestamptz、loggedDate は date(ローカル日付)。

## 7. 完了の定義(DoD)
- [ ] timeCalc 全パターン + 境界テスト green
- [ ] POST/GET/PATCH/DELETE + owner-check green
- [ ] EntryForm で 2項目入力→残り自動表示
- [ ] MoodSelector 提案ムード prefill + 編集
- [ ] E2E(活動選択→時間入力→保存)green

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
