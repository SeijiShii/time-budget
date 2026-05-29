# AI_LOG セッション D20260529_017 — /flow:claim (C20260529-001 live feedback)

**実行日時**: 2026-05-29 18:00 (+09:00)
**コマンド**: /flow:claim (3件、複数機能横断) → 本セッション内で revise/wording/fix 実装 + 再デプロイ
**状態**: 完了(解決 + 本番反映)
**含まれる decision**: D20260529-049 〜 D20260529-052

---

## 主要決定サマリ
- C20260529-001 (本番ライブ確認 3 件):
  1. フォント → revise: M PLUS Rounded 1c → Noto Sans JP + system fallback(レンダリング安定)
  2. 日本語コピー → wording: えらぶ/あたらしい/よみこみ/きろく → 選ぶ/新しい/読み込み/記録 等 自然化
  3. 作者を支援ボタン → fix: SPEC §1.1 記載の UI 未実装 → ふりかえり画面に配置(O43 価格明示)
- 副次発見+根治: `tsc -b` が src へ .js emit → vite が .js を .tsx より優先解決 → vitest が stale code 実行。build=`tsc --noEmit` 化 + noEmit:true + emit .js 57 件除去(git rm 含む)。
- 全 75 tests + 6 E2E green、再デプロイ + 本番スモーク green。

## 生成・更新したアーティファクト
- docs/_unrouted/claim_C20260529-001_live-feedback/000_CLAIM_REPORT.md
- src: index.css/index.html(font)/ HomePage/EntryForm/App(wording)/ SupportButton(新規)+ ReviewPage(配置)
- design-system.md §3 / package.json(build)/ tsconfig(noEmit)/ .gitignore

---

## Decisions

```yaml
- id: D20260529-049
  timestamp: 2026-05-29T18:00:00+09:00
  command: /flow:claim
  phase: 三項照合 / フォント
  question: フォントレンダリング不良
  chosen: "revise: Noto Sans JP + system fallback(標準 WEB フォント)"
  chosen_type: explicit-choice
  depends_on: [D20260529-018]
  context: 期待≠SPEC(M PLUS Rounded)→ design-system フォント swap。
- id: D20260529-050
  timestamp: 2026-05-29T18:02:00+09:00
  command: /flow:claim
  phase: 三項照合 / コピー
  question: 日本語の不自然さ
  chosen: "wording: 過剰ひらがな/活動↔やったこと 不整合を自然な日本語に校正"
  chosen_type: explicit-choice
  depends_on: []
  context: Wording gate(P4.45)を defer していた分をライブ確認で実施。
- id: D20260529-051
  timestamp: 2026-05-29T18:04:00+09:00
  command: /flow:claim
  phase: 三項照合 / 支援ボタン
  question: 作者を支援ボタン未配置
  chosen: "fix: SupportButton をふりかえり画面に配置(O43 価格明示、ゲスト 401 はやさしく案内、Stripe/サインイン UI 後続)"
  chosen_type: auto-recommended
  depends_on: [D20260529-028]
  context: support/001 SPEC §1.1 記載の導線が UI 未実装 = 実装漏れ。
- id: D20260529-052
  timestamp: 2026-05-29T18:10:00+09:00
  command: /flow:claim
  phase: 副次発見 / ビルド
  question: vitest が stale code を実行する不具合の根治
  chosen: "tsc -b の src emit を停止(build=tsc --noEmit + noEmit:true)、emit .js 57 件除去(git rm)。vite が .js を .tsx より優先解決する罠の根治。"
  chosen_type: auto-recommended
  depends_on: []
  context: wording 変更が vitest に反映されず発覚。HomePage.js(stale)が HomePage.tsx より優先 import されていた。
```
