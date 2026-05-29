# AI_LOG セッション D20260529_008 — /flow:feature (legal)

**実行日時**: 2026-05-29 14:45 (+09:00)
**コマンド**: /flow:feature(連続設計モード)
**対象**: legal(feature, P2)
**状態**: 完了
**含まれる decision**: D20260529-024 〜 D20260529-025

---

## 主要決定サマリ
- 法務 3 ページ(privacy/terms/特商法)+ フッタ導線(O55)+ support からの特商法リンク(O43)。
- [論点-008] open: 特商法 事業者情報の確定(release 前)。
- 静的中心、E2E は到達性 + snapshot。

## 生成・更新したアーティファクト
- 新規: legal/001_SPEC 〜 004_E2E_TEST
- 更新: legal/INDEX, docs/INDEX

---

## Decisions

```yaml
- id: D20260529-024
  timestamp: 2026-05-29T14:45:00+09:00
  command: /flow:feature
  phase: Step 3 / 法務ページ設計
  question: 法務ページと導線
  chosen: "3 ページ + フッタ常設導線(O55) + support→特商法(O43)"
  chosen_type: auto-recommended
  depends_on: []
  context: concept §9。cookieless のため Cookie ポリシー不要。

- id: D20260529-025
  timestamp: 2026-05-29T14:46:00+09:00
  command: /flow:feature
  phase: Step 3.2 / 未決事項
  question: 特商法 事業者情報の記載
  recommended: "請求あれば遅滞なく開示で住所省略(個人事業主標準)"
  chosen: null
  chosen_type: open
  depends_on: []
  context: "[論点-008] tip-jar 公開前(release)に確定。"
```
