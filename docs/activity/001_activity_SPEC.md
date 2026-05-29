# activity 機能仕様書

> **役割**: 活動(やったこと)マスタの作成・選択・一覧・活動別ムード平均算出。
> **タグ**: feature, auth-required
> **最終更新**: 2026-05-29
> **入力**: ../concept.md §1.1(UC1,3)/ §5 / §3.X NFR、_shared/db, _shared/types, _shared/auth

## 1. 詳細 UC

### UC1: 活動を新規作成(concept §1.1 #1)
- トリガー: 「やったことを追加」ボタン / 記録入力で新規活動名を入力。
- 入力: 活動名(1-100 文字)。
- 処理: user_id スコープで activities に INSERT。
- 出力: 作成された活動を一覧/選択肢に追加。**この時点ではムードは持たない**(ムードは time_entry 側、初期値 普通=normal は記録時)。

### UC2: 活動一覧 + 統計表示(concept §1.1 #3,4)
- トリガー: ホーム / 活動一覧画面。
- 処理: アクティブな活動(archived_at IS NULL)を取得し、各活動の **時間総計(SUM duration_min)** と **ムード平均(AVG mood → valueToMood)** と記録数を結合(ActivityWithStats)。<!-- spec-review R2/R3: この stats は全期間集計(提案ムード/一覧用)。期間フィルタ集計は review が担当。集計は _shared/db aggregateByActivity を共用。 -->
- 出力: 活動カード一覧(名前 + 総時間 + 平均ムード表情 + 記録数)。

### UC3: 活動を選んで記録へ(concept §1.1 #3)
- トリガー: 活動カードをタップ。
- 処理: time-entry 入力へ遷移。**提案ムード = その活動のムード平均(valueToMood)** をデフォルト選択(編集可)。
- 出力: time-entry 入力画面(activity_id + 提案ムード prefill)。

### UC4: 活動をアーカイブ
- トリガー: 活動の「アーカイブ」操作。
- 処理: archived_at = now()(soft delete、記録は残す)。

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | /api/activities | (query: include_stats, period?) | ActivityWithStats[] | 要(withOwner) |
| POST | /api/activities | { name } | Activity | 要 |
| PATCH | /api/activities/:id | { name? , archived? } | Activity | 要(owner) |
### 2.3 副作用
- activities INSERT/UPDATE。集計は time_entries を JOIN。

## 3. データモデル
- 新規エンティティなし(_shared/db activities を使用)。ActivityWithStats は集計 DTO(_shared/types)。

## 4. バリデーション + エラーケース
### 4.1 バリデーション(Zod, SEC-002)
| 対象 | ルール | エラー |
|---|---|---|
| name | 1-100 文字、trim、空不可 | 「活動名を入力してね」 |
### 4.2 エラーケース
| ID | 条件 | 応答 |
|---|---|---|
| E1 | 他人の活動を PATCH | 404(SEC-001) |
| E2 | name 重複 | 許可(同名活動 OK、ユーザー判断) |
| E3 | 未認証 | 匿名ゲスト userId で続行 |

## 5. 機能固有 NFR + 連携
- 一覧 + 統計取得 < 1s(個人規模)。集計は GROUP BY + JOIN 1 クエリ。
- 依存: _shared/db, _shared/types, _shared/auth。被依存: time-entry(選択 + 提案ムード), review。

## 6.1 認可(auth-required)
- 全 API で withOwner(user_id スコープ)。他人活動は 404。

## 7. スコープ外
- 活動のカテゴリ分け / タグ / 色分け(MVP 外)。
- 活動の並び替え保存(MVP は更新日 or 名前順)。

## 8. 未決事項
- 現時点で論点なし(2026-05-29)。提案ムードのデフォルトは「ムード平均の最寄り段階」(valueToMood)で確定。

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
