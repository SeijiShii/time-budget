# _shared/types 実装計画書

> **入力**: ./001__shared_types_SPEC.md, ../../concept.md §1.4
> **最終更新**: 2026-05-29

## 1. 実装対象ファイル一覧
| ファイル | 責務 | 依存 | LOC |
|---|---|---|---|
| src/types/mood.ts | Mood enum + MOOD_VALUE + valueToMood + ラベル/色マップ | — | 50 |
| src/types/models.ts | Activity / TimeEntry / ActivityWithStats | — | 30 |
| src/types/index.ts | re-export | — | 5 |

## 2. 実装 Phase 分割
### Phase 1 (RED→GREEN→IMPROVE): mood.ts
- MOODS / MOOD_VALUE / valueToMood(クランプ + round)+ ラベル/色マップ。
- テスト: valueToMood の境界(1.4→good, 1.6→very_good, 範囲外クランプ)。
### Phase 2: models.ts + index.ts
- 型定義 + re-export。

## 3. 依存関係順序
```
mood.ts → models.ts → index.ts
```

## 4. 既存ファイルへの影響
- なし。

## 5. 横断フォルダへの追加・変更
- _shared/db の smallint と MOOD_VALUE の整合を保つ(-2..+2)。

## 6. リスク・注意点
- valueToMood の丸め規則を review/集計表示と一致させる。

## 7. 完了の定義(DoD)
- [ ] Mood 型 + 変換ヘルパ + 単体テスト green
- [ ] models 型 export

## 8. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
