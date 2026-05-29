# _shared/types 共通型仕様書

> **役割**: Mood enum(5段階)+ Activity / TimeEntry の共通型 + mood ヘルパ。全機能が参照。
> **タグ**: cross-cutting
> **最終更新**: 2026-05-29
> **入力**: ../../concept.md §5, _shared/db SPEC, design-system.md

## 1. 提供インターフェース
- `Mood` 型 + 値マッピング、`Activity` / `TimeEntry` 型、mood ↔ ラベル/色/内部値の変換ヘルパ。

## 2. データモデル(型定義)

### Mood(5段階)
| key | 内部値 | ラベル(JA) | 色トークン |
|---|---|---|---|
| `very_good` | +2 | とても良い | --mood-very-good |
| `good` | +1 | 良い | --mood-good |
| `normal` | 0 | 普通(default) | --mood-normal |
| `bad` | -1 | 残念 | --mood-bad |
| `very_bad` | -2 | とても残念 | --mood-very-bad |

```ts
export const MOODS = ['very_bad','bad','normal','good','very_good'] as const;
export type Mood = typeof MOODS[number];
export const MOOD_VALUE: Record<Mood, number> = { very_bad:-2, bad:-1, normal:0, good:1, very_good:2 };
// 逆引き: 平均値(小数) → 最寄り Mood
export function valueToMood(v: number): Mood; // round half up して -2..+2 にクランプ <!-- spec-review R1: 中間値は round half up で統一(timeCalc と同規則) -->
```

### Activity / TimeEntry
```ts
export interface Activity { id:string; userId:string; name:string; createdAt:string; archivedAt:string|null; }
export interface TimeEntry { id:string; userId:string; activityId:string; startedAt:string|null; endedAt:string|null; durationMin:number; mood:Mood; loggedDate:string; createdAt:string; }
export interface ActivityWithStats extends Activity { totalMin:number; avgMoodValue:number; avgMood:Mood; entryCount:number; }
```

## 3. バリデーション
- mood は MOODS のいずれか(Zod enum、SEC-002)。durationMin は 15 の倍数。

## 4. エラーケース
- valueToMood: 範囲外は -2/+2 にクランプ。

## 5. NFR + 連携
- 被依存: 全機能 + _shared/db(値整合)。

## 7. スコープ外
- i18n 文言は wording / i18n カタログ側(本型はキーのみ)。

## 8. 未決事項
- 現時点で論点なし(2026-05-29)。

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
