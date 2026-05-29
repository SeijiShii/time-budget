# AI_LOG セッション D20260529_013 — /flow:spec-review (product-wide)

**実行日時**: 2026-05-29 15:40 (+09:00)
**コマンド**: /flow:spec-review(auto-pick、全対象)
**対象**: プロダクト全体(8 対象、Spec-review gate P3.7)
**状態**: 完了
**含まれる decision**: D20260529-031 〜 D20260529-035

---

## 主要決定サマリ
- greenfield のためコードベース調査は cross-design 一貫性・依存正当性・再利用中心。
- 指摘 5 件(Medium 3 / Low 1 / Info 1)、全て auto-pick で確定 + 001-004 反映。
- R1 丸め規則 round half up 統一 / R2 集計責務分離(activity=全期間/review=期間)/ R3 集計共通ヘルパ aggregateByActivity / R4 linkGuest 全サインインフック / R5 ルート到達性は design 視覚レビューへ。

## 生成・更新したアーティファクト
- 新規: docs/SPEC_REVIEW_20260529.md
- 更新(反映): time-entry/001, _shared/types/001, activity/001, review/001, _shared/auth/001, _shared/db/002, activity/002, review/002

---

## Decisions

```yaml
- id: D20260529-031
  timestamp: 2026-05-29T15:40:00+09:00
  command: /flow:spec-review
  phase: Step 4 / R1 丸め規則
  question: timeCalc/valueToMood の中間値丸め規則
  chosen: "round half up 統一(両者同規則)"
  chosen_type: auto-recommended
  depends_on: [D20260529-027, D20260529-022]
  context: 文書間で half boundary が暗黙だった。実装ブレ防止。
- id: D20260529-032
  timestamp: 2026-05-29T15:41:00+09:00
  command: /flow:spec-review
  phase: Step 4 / R2 集計責務
  question: activity stats と review stats の責務
  chosen: "activity=全期間集計(提案ムード/一覧)、review=期間フィルタ集計"
  chosen_type: auto-recommended
  depends_on: [D20260529-026, D20260529-029]
  context: 責務曖昧→二重実装/乖離リスク。明確分離。
- id: D20260529-033
  timestamp: 2026-05-29T15:42:00+09:00
  command: /flow:spec-review
  phase: Step 4 / R3 集計共通化
  question: 集計クエリの再利用
  chosen: "_shared/db に aggregateByActivity(userId,{from?,to?}) 新設、activity/review 共用"
  chosen_type: auto-recommended
  depends_on: [D20260529-032]
  context: 再利用原則。期間なし=全期間で activity、期間あり=review。
- id: D20260529-034
  timestamp: 2026-05-29T15:43:00+09:00
  command: /flow:spec-review
  phase: Step 4 / R4 ゲスト連携
  question: linkGuest の実行タイミング
  chosen: "全サインイン完了フックで常時実行(support 固有にしない)"
  chosen_type: auto-recommended
  depends_on: [D20260529-023, D20260529-028]
  context: 支援経由サインインでも記録引き継ぎを確実に。
- id: D20260529-035
  timestamp: 2026-05-29T15:44:00+09:00
  command: /flow:spec-review
  phase: Step 4 / R5 ルート到達性
  question: orphaned page 防止
  chosen: "グローバルナビ(home/review/activity) + フッタ(legal) + 振り返り内導線(support)、design 視覚レビューで確認"
  chosen_type: auto-recommended
  depends_on: []
  context: O55。tdd/design で検証。
```
