<!-- auto-generated-start -->
# 設計レビューレポート — 時間の家計簿(プロダクト全体)

**レビュー日**: 2026-05-29
**レビュー実施者**: Claude (Opus 4.8)
**対象**: 全8対象(_shared/db, types, auth / legal, activity, time-entry, support, review)
**入力**: 各 001-004 + concept.md + design-system.md
**観点ソース**: 組み込みチェックリスト(review-perspectives.md は未配置のため組み込みのみ)
**モード**: auto-pick
**severity-threshold**: low

## 1. レビューサマリー

| 観点 | 評価 | 備考 |
|------|------|------|
| 仕様の明確性 | OK | 8 対象とも UC/IO/データ/エラー/NFR を記載 |
| 既存パターンとの一貫性 | OK | greenfield。_shared/* + design-system が基準パターン |
| API 設計 | OK | REST、user_id スコープ統一 |
| エラーハンドリング | OK | 各 SPEC §4 にエラーケース |
| テストカバレッジ | 要確認 | timeCalc/valueToMood の境界規則の一貫性(R1) |
| 影響範囲・副作用 | OK | greenfield(既存呼び出し元なし) |
| API 流用・責務逸脱 | 要確認 | activity stats と review stats の集計責務の重複(R2) |
| 既存実装の再利用 | 要確認 | 集計クエリ(SUM/AVG mood)の共通化(R3) |
| データ移行・互換性 | OK | 新規 PJ、移行なし。ゲスト→アカウント連携は linkGuest |
| 権限・認可 | OK | withOwner 統一(SEC-001) |
| UX・操作性 | OK | 提案ムード prefill / 空状態 / O43/O55 導線 |

## 2. 指摘事項(severity 降順)

### [R1] 時間/ムードの丸め規則の一貫性 (severity=Medium → 指摘事項)
- **対象**: time-entry/001,003(timeCalc 15分丸め)、_shared/types(valueToMood)、review/activity(avgMood 表示)
- **問題**: timeCalc の 15 分丸めと valueToMood の段階丸めで「half boundary(ちょうど中間)」の規則が文書間で暗黙。実装者がブレる余地。
- **推奨**: **round half up(中間は上側へ)** に統一明記。timeCalc・valueToMood とも同規則。
- **種別**: 指摘事項(自動反映)
- **chosen**: round half up に統一、各 SPEC/UNIT に明記
- **反映先**: time-entry/001 §UC1-algo、_shared/types/001

### [R2] activity stats(全期間)と review stats(期間)の集計責務の分離 (severity=Medium)
- **対象**: activity/001 GET stats、review/001 GET /api/review
- **問題**: 両者が SUM(duration)/AVG(mood) を計算。責務が曖昧だと二重実装・乖離リスク。
- **推奨**: **責務を明確分離** — activity GET stats = **全期間集計**(提案ムード/一覧表示用)、review = **期間フィルタ集計**(振り返り用)。集計ロジックは共通ヘルパに寄せる(R3)。
- **chosen**: activity=全期間、review=期間、と明示
- **反映先**: activity/001 §1 UC2、review/001 §1 UC1

### [R3] 集計クエリの共通化(再利用) (severity=Medium → 指摘事項、P 系: 再利用)
- **対象**: activity/002 PLAN、review/002 PLAN、_shared/db
- **問題**: 活動別集計(SUM duration, AVG mood, COUNT, GROUP BY activity)が activity と review で別実装になると乖離する。
- **推奨**: `_shared/db` に **集計ヘルパ `aggregateByActivity(userId, {from?, to?})`** を置き、activity(from/to なし=全期間)と review(期間あり)が共用。valueToMood は _shared/types を共用。
- **chosen**: 集計ヘルパを _shared/db に新設、両者が利用
- **反映先**: _shared/db/002 PLAN(ヘルパ追加)、activity/002、review/002

### [R4] ゲスト→サインイン時のデータ引き継ぎと support の順序 (severity=Low)
- **対象**: support/001(要サインイン)、_shared/auth(linkGuest)
- **問題**: ゲストで記録 → 支援のためサインイン時、記録の引き継ぎ(linkGuest)が確実に走る必要。
- **推奨**: サインインフロー完了時に必ず linkGuest を実行(support 経由サインインも同様)。
- **chosen**: linkGuest はサインイン完了フックで常時実行(support 固有処理にしない)
- **反映先**: _shared/auth/001 §1(連携は全サインイン経路で)

### [R5] ルート到達性(O55)の全体確認 (severity=Info)
- **対象**: 全画面ルーティング
- **推奨**: home / review / activity / time-entry はグローバルナビ、legal はフッタ常設、support は振り返り内導線。tdd/design 視覚レビューで orphaned page 検出。
- **chosen**: ナビ設計を design 視覚レビュー(P4.4)で確認
- **反映先**: 記録のみ(905)

## 3. コードベース調査結果

### 3.1 既存パターン
- greenfield。基準パターン = _shared/db(Drizzle)、_shared/auth(withOwner)、_shared/types(Mood/valueToMood)、design-system トークン。各機能はこれらに準拠する設計で一貫。

### 3.2 影響範囲分析
- 既存実装なし(新規 PJ)。横断 _shared/* が全機能に被依存 → _shared 変更時は全機能に波及(設計順序は優先度順で担保済み)。

### 3.3 API 責務の評価
- activity GET stats と review GET の責務を R2 で分離明確化。集計実装は R3 で共通ヘルパに集約 → 責務逸脱を予防。

## 4. 設計判断ログ

| # | 判断項目 | 結論 | chosen_type | 反映先 |
|---|---|---|---|---|
| D1 (R1) | 丸め規則 | round half up 統一 | auto-recommended | time-entry/001, types/001 |
| D2 (R2) | 集計責務分離 | activity=全期間 / review=期間 | auto-recommended | activity/001, review/001 |
| D3 (R3) | 集計共通化 | _shared/db aggregateByActivity ヘルパ | auto-recommended | _shared/db/002, activity/002, review/002 |
| D4 (R4) | ゲスト連携順序 | サインイン完了フックで常時 linkGuest | auto-recommended | _shared/auth/001 |
| D5 (R5) | ルート到達性 | design 視覚レビューで確認 | auto-recommended | (905) |

## 5. 次のステップ
- 反映済み 001-004 を確認
- `/flow:tdd`(連続実装モード)で優先度順に実装着手(_shared/db から)
<!-- auto-generated-end -->
