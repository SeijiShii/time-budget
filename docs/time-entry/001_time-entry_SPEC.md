# time-entry 機能仕様書

> **役割**: 時間記録の入力(開始/終了/経過の自動算出、15分単位)+ ムード5段階記録 + 編集/削除。
> **タグ**: feature, auth-required
> **最終更新**: 2026-05-29
> **入力**: ../concept.md §1.1(UC2,3)/ §5、_shared/db, _shared/types(Mood), activity

## 1. 詳細 UC

### UC1: 時間を入力して記録(concept §1.1 #2,3)
- トリガー: 活動を選択 → 記録入力画面。
- 入力:
  - 開始時刻 / 終了時刻 / 経過時間(15分単位)の **3 項目**
  - **最後に入力した 2 つから残りの 1 つを自動算出**(下記アルゴリズム)
  - ムード(5段階)。**提案ムード = 活動別ムード平均(activity から prefill)**、初回 or 平均なしは「普通」。編集可。
  - 記録対象日(logged_date、デフォルト今日)
- 処理: time_entries に INSERT(user_id, activity_id, started_at?, ended_at?, duration_min, mood, logged_date)。
- 出力: 保存完了 → 一覧/振り返りに反映。

### UC1-algo: 時間 3 項目の自動算出
- 状態: { started, ended, duration } のうち 2 つが既知。
- ルール(最後に編集した 2 フィールドを優先、残り 1 つを算出):
  - started + ended 既知 → duration = round15(ended - started)
  - started + duration 既知 → ended = started + duration
  - ended + duration 既知 → started = ended - duration
- **15分丸め**: duration は常に 15 の倍数。started/ended から算出した duration は最寄り 15 分に丸め。<!-- spec-review R1: 中間値は round half up(上側へ)で統一。valueToMood と同規則。 -->
- 3 つ全部編集された場合は「最後に触れていない 1 つ」を再計算(整合維持)。
- duration のみ入力(時刻なし)も許可(「90分ジョギングした」だけの記録)。

### UC2: 記録の編集 / 削除
- 既存記録の duration / mood / logged_date / activity を編集。削除可(物理削除)。

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | /api/entries | (query: period?, activity_id?) | TimeEntry[] | 要 |
| POST | /api/entries | { activityId, startedAt?, endedAt?, durationMin, mood, loggedDate } | TimeEntry | 要 |
| PATCH | /api/entries/:id | 部分更新 | TimeEntry | 要(owner) |
| DELETE | /api/entries/:id | — | 204 | 要(owner) |
### 2.3 副作用
- time_entries INSERT/UPDATE/DELETE。

## 3. データモデル
- _shared/db time_entries を使用。新規なし。

## 4. バリデーション + エラーケース
### 4.1 バリデーション(Zod, SEC-002)
| 対象 | ルール | エラー |
|---|---|---|
| durationMin | > 0、15 の倍数 | 「15分単位で入力してね」 |
| mood | MOODS のいずれか | enum 検証 |
| startedAt/endedAt | 任意、両方ある時 ended > started | 「終了は開始より後に」 |
| loggedDate | 有効な日付、未来日は warning(許可) | |
| activityId | 自分の活動 | 404 if 他人 |
### 4.2 エラーケース
| ID | 条件 | 応答 |
|---|---|---|
| E1 | 他人の entry を編集/削除 | 404(SEC-001) |
| E2 | duration 算出が負 | 400(「終了は開始より後に」) |
| E3 | 3項目すべて空 | 400(最低 duration 必要) |

## 5. 機能固有 NFR + 連携
- 入力→保存 < 1s。時間算出はクライアント即時(純関数 helper)。
- 依存: activity(選択 + 提案ムード), _shared/db, _shared/types, _shared/auth。被依存: review。

## 6.1 認可(auth-required)
- 全 API withOwner。他人 entry は 404。

## 7. スコープ外
- タイマー(リアルタイム計測、ストップウォッチ)— MVP 外(手動入力主体)。
- 秒単位 / 1分単位(15分固定)。

## 8. 未決事項
- 現時点で論点なし(2026-05-29)。「最後に編集した2つを優先」は UI 状態(どのフィールドが最後に dirty か)で判定。

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
