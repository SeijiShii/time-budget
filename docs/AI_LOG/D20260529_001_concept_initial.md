# AI_LOG セッション D20260529_001 — /flow:concept (initial)

**実行日時**: 2026-05-29 13:00 〜 (+09:00)
**コマンド**: /flow:concept
**対象**: プロジェクト全体(初版作成)
**実行者**: Claude (Opus 4.8) + seiji
**状態**: 完了
**含まれる decision**: D20260529-001 〜 D20260529-009 (9 件)
**ファイル**: `D20260529_001_concept_initial.md`

---

## 主要決定サマリ(人間向け要約)

| ID | テーマ | 採用 | type |
|---|---|---|---|
| D20260529-001 | プロダクト一行説明 | 時間の家計簿(やったこと×ムードで時間を振り返る) | auto-recommended |
| D20260529-002 | 技術スタック | Vite+React+TS / Vercel Functions / Neon / Drizzle / Clerk / shadcn | auto-recommended |
| D20260529-003 | 認証 | Clerk 匿名ゲスト → 段階認証 (O22) | auto-recommended |
| D20260529-004 | 収益 | tip-jar(Stripe 100円 作者支援、完全無料維持) | auto-recommended |
| D20260529-005 | 外部 AI | 使わない(MVP 外) | auto-recommended |
| D20260529-006 | アナリティクス | Vercel Web Analytics (cookieless) | auto-recommended |
| D20260529-007 | デザイン方向 | 遊び心・元気・カラフル | explicit-choice |
| D20260529-008 | ムード平均の数値マッピング | [論点-001] open | open |
| D20260529-009 | Git リポジトリ | https://github.com/SeijiShii/time-badget | explicit-choice |

## 依存関係

- D20260529-003 → 依存: [D20260529-002]
- D20260529-004 → 依存: [D20260529-003]
外部依存: なし(初版セッション)

## 生成・更新したアーティファクト

- 新規: `docs/concept.md` (§1〜§12)
- 新規: `docs/INDEX.md`, `docs/DOC_MAP.md`, `docs/PREREQUISITES.md`, `docs/SCENARIO.md`
- 新規: `docs/AI_LOG/INDEX.md` + 本セッションファイル
- 新規: 機能フォルダ README + INDEX (activity / time-entry / review / support / legal)
- 新規: 横断フォルダ README + INDEX (_shared/db / _shared/types / _shared/auth)
- 新規: ルート `README.md`
- 更新: `wants.md` (クリア)

## 学習・改善

- 本 PJ では学習トリガーなし(既存 perspectives / preferences で充足)。

---

## Decisions

```yaml
- id: D20260529-001
  timestamp: 2026-05-29T13:05:00+09:00
  command: /flow:concept
  phase: Step 2 / Q1 プロダクト名
  question: プロダクト名と一行説明
  options:
    - "時間の家計簿 (recommended)"
  recommended: "時間の家計簿"
  chosen: "時間の家計簿"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    wants.md 冒頭から確定済み。/flow:seed 由来の詳細な wants を確認形式で採用。

- id: D20260529-002
  timestamp: 2026-05-29T13:06:00+09:00
  command: /flow:concept
  phase: Step 2 / Q10-11 技術選定・リソース選定
  question: 技術スタックを何にするか
  options:
    - "Vite+React+TS / Vercel Functions / Neon / Drizzle / Clerk / shadcn (recommended)"
    - "Next.js full-stack"
  recommended: "Vite+React+TS スタック"
  chosen: "Vite+React+TS / Vercel Functions / Neon / Drizzle / Clerk / shadcn/ui+Tailwind / TanStack Query / Recharts / Sentry"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    wants.md の技術選好 + preferences.md(5-6 PJ 実績の強い選好)で完全一致。
    SEO 要件は LP のみで SPA で十分のため Next.js は不採用。

- id: D20260529-003
  timestamp: 2026-05-29T13:07:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.7 認証
  question: 認証方式と認証摩擦設計
  options:
    - "Clerk 匿名ゲスト → 段階認証 (recommended)"
    - "初回からアカウント必須"
  recommended: "Clerk 匿名ゲスト → 段階認証"
  chosen: "Clerk 匿名ゲスト → 段階認証 (O22)、クラウド同期/課金時のみ認証要求、ゲスト→アカウント連携でデータ引き継ぎ"
  chosen_type: auto-recommended
  depends_on: [D20260529-002]
  context: |
    wants「まず触れて、複数端末/支援のタイミングで認証」+ gohoubi-chokin パターン。

- id: D20260529-004
  timestamp: 2026-05-29T13:08:00+09:00
  command: /flow:concept
  phase: Step 2 / 収益モデル
  question: 収益モデル
  options:
    - "tip-jar (Stripe 100円 作者支援) (recommended)"
  recommended: "tip-jar"
  chosen: "tip-jar(完全無料維持 + 100円で作者支援、いいね型)"
  chosen_type: auto-recommended
  depends_on: [D20260529-003]
  context: |
    wants monetization_hint=tip-jar-fallback。自然な課金導線が薄いため。

- id: D20260529-005
  timestamp: 2026-05-29T13:09:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.5 外部 AI
  question: 外部 AI サービスを使うか
  options:
    - "使わない (recommended)"
    - "使う"
  recommended: "使わない"
  chosen: "使わない(MVP 外、将来 振り返り傾向要約に任意採用余地)"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    wants「MVP は使わない」。記録と集計が主目的で AI 必須でない。

- id: D20260529-006
  timestamp: 2026-05-29T13:10:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.6 アナリティクス
  question: アナリティクス・計測ツール
  options:
    - "Vercel Web Analytics (cookieless) (recommended)"
    - "入れない"
  recommended: "Vercel Web Analytics (cookieless)"
  chosen: "Vercel Web Analytics (cookieless)"
  chosen_type: auto-recommended
  depends_on: []
  context: |
    public tip-jar で流入計測が有用 + consent banner 不要(Cookie 不使用)。
    shipyard / gohoubi-chokin と同パターン。

- id: D20260529-007
  timestamp: 2026-05-29T13:15:00+09:00
  command: /flow:concept
  phase: Step 2 / Q12.12 デザイン方向
  question: デザイン方向(世界観・トーン)
  options:
    - "穏やか・温かみ・ミニマル (recommended)"
    - "端正・ニュートラル・データ重視"
    - "遊び心・元気・カラフル"
  recommended: "穏やか・温かみ・ミニマル"
  chosen: "遊び心・元気・カラフル"
  chosen_type: explicit-choice
  depends_on: []
  context: |
    AI 推奨は wants の「淡々と自分を見つめる/不安・競争を煽らない」から穏やか路線。
    ユーザーは明示的に「遊び心・元気・カラフル」を選択。
    → カラフル路線でも charter §2.2(中毒性/競争/射幸心)は厳守する注記を §12.12 に追加。

- id: D20260529-008
  timestamp: 2026-05-29T13:16:00+09:00
  command: /flow:concept
  phase: Step 3 / 論点抽出
  question: ムード5段階の数値マッピングと平均の見せ方
  options:
    - "案 A: -2〜+2 整数、平均は小数 → 最寄り段階 + 値併記 (recommended)"
    - "案 B: 1〜5 整数、平均そのまま小数"
  recommended: "案 A"
  chosen: null
  chosen_type: open
  depends_on: []
  context: |
    家計簿メタファ(良い時間=プラス/残念=マイナス)に -2〜+2 が合うが、
    feature(time-entry/review)設計時に確定。[論点-001]。

- id: D20260529-009
  timestamp: 2026-05-29T13:30:00+09:00
  command: /flow:concept
  phase: 補足 / Git リポジトリ
  question: Git リポジトリ URL
  options:
    - "https://github.com/SeijiShii/time-badget (ユーザー提示)"
  recommended: "https://github.com/SeijiShii/time-badget"
  chosen: "https://github.com/SeijiShii/time-badget"
  chosen_type: explicit-choice
  depends_on: []
  context: |
    セッション中にユーザーが repo URL を提示。repo 名は time-badget(綴りはプロダクト名と異なる)。
```
