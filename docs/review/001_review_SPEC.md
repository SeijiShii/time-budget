# review 機能仕様書

> **役割**: 振り返り(活動別の時間総計・ムード平均・期間フィルタ・グラフ)。「良い時間/残念な時間」の可視化。
> **タグ**: feature, auth-required, analytics(自分の集計閲覧)
> **最終更新**: 2026-05-29
> **入力**: ../concept.md §1.1(UC4)/ §5、time-entry, activity, _shared/types(valueToMood)

## 1. 詳細 UC

### UC1: 期間を選んで振り返る(concept §1.1 #4)
- トリガー: 振り返り画面。
- 入力: 期間選択(今週 / 今月 / カスタム範囲)。
- 処理: 期間内の time_entries を user_id スコープで集計:<!-- spec-review R2/R3: review は期間フィルタ集計(activity は全期間)。集計は _shared/db aggregateByActivity(userId,{from,to}) を共用。 -->
  - **活動別**: SUM(duration_min)=時間総計、AVG(mood)=ムード平均(→valueToMood)、COUNT
  - **全体**: 総時間、全体ムード平均、記録数
- 出力:
  - 活動別ランキング(時間総計降順)+ 各活動のムード平均表情
  - **時間 × ムードの可視化**(例: 横棒=時間、色=ムード平均色)= 「どの活動に時間を使い、それは良い時間だったか」
  - 期間サマリ(総時間、平均ムード)
  - グラフ(Recharts): 活動別時間の横棒 / ムード分布 / 日次推移(任意)

### UC2: 「良い時間/残念な時間」の俯瞰
- 活動を時間 × ムードの 2 軸で見せる(時間が多くムードが低い活動 = 見直し候補を「責めずに」提示)。

## 2. 入出力
### 2.1 API
| メソッド | パス | 入力 | 出力 | 認証 |
|---|---|---|---|---|
| GET | /api/review | query: from, to (日付) | { perActivity: ActivityWithStats[], overall: { totalMin, avgMoodValue, avgMood, entryCount } } | 要(withOwner) |
### 2.3 副作用
- なし(読み取り集計のみ)。

## 3. データモデル
- 集計 DTO(_shared/types ActivityWithStats + overall)。新規テーブルなし。

## 4. バリデーション + エラーケース
| ID | 条件 | 応答 |
|---|---|---|
| E1 | from > to | 400 |
| E2 | 記録ゼロ期間 | 空状態(自作 SVG イラスト「まだ記録がありません」) |
| E3 | 未認証 | 匿名ゲストの集計 |

## 5. 機能固有 NFR + 連携
- 集計 < 2s(個人規模、GROUP BY 1 クエリ)。
- 依存: time-entry, activity, _shared/types(valueToMood), _shared/db, _shared/auth。

## 6.1 認可(auth-required)
- withOwner、user_id スコープ集計。

## 6.6 analytics
- 自分のデータ集計のみ(他人比較・ランキングなし、charter §2.2)。

## 7. スコープ外
- 他人との比較 / 平均との比較 / SNS シェア用画像生成は §4.8.2 製品内グロースで別途(MVP は表示まで)。
- AI による振り返り要約(将来、concept §6 任意)。

## 8. 未決事項
### [論点-009] 時間×ムードの可視化の具体形
- 影響範囲: review UI, design-system
- 問い: 横棒(色=ムード)/ 散布図(x=時間,y=ムード)/ カード一覧 のどれを主にするか
- 推奨: **横棒(長さ=時間、色=ムード平均)+ 活動カード一覧**。直感的で家計簿の「費目別」に近い。散布図は情報密度高いが初見に難。
- 判断期限: review 設計レビュー / 実装時(/flow:design 視覚レビューで確定)
- 担当: 本人 / Claude

## 9. 更新履歴
| 日付 | 変更 | 実行者 |
|---|---|---|
| 2026-05-29 | 初版作成 | /flow:feature |
