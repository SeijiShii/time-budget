# クレーム判定レポート

**claim id**: C20260530-001
**判定日**: 2026-05-30
**判定者**: Claude (claude-opus-4-8[1m]) + seiji
**判定**: バグ (fix)

## 1. 三項照合

### 1.1 期待 (Expected)
ブラウザタブ / ブックマーク / PWA で favicon（ブランドマーク）が表示される。

### 1.2 既存仕様 (Spec)
- `docs/design/design-system.md §7`:
  > **ブランドマーク(PWA / public-facing 必須)**: 単一 SVG ソース → `favicon.svg` / `favicon.ico` / `apple-touch-icon.png`(180²)/ `icon-192/512.png` / `icon-maskable-512.png` / `manifest.json` icons + HTML head wiring。実装時 `scripts/gen-favicon.js`(sharp + to-ico)で派生生成。
  → favicon は **必須仕様**。派生生成スクリプトまで設計済み。
- `index.html`:7-8: `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` + `<link rel="manifest" href="/manifest.json" />`
  → HTML head wiring は **実装済み**。

### 1.3 現実 (Actual)
- `public/` ディレクトリ自体が存在しない（Vite の static 配信元）。
- `favicon.svg` / `manifest.json` がリポジトリ内のどこにも存在しない（`find` で 0 件）。
- `scripts/gen-favicon.js`（design-system §7 が指定する派生生成スクリプト）も未作成。
- 結果: `/favicon.svg` と `/manifest.json` が **404** → favicon 非表示。
- `dist/index.html` にも同じ参照が出力されており、本番でも未表示。

### 1.4 照合結果
**期待 = SPEC 記載通り（favicon 必須）≠ 現実（アセット未作成で 404）**。
HTML wiring は SPEC 通り存在するが、派生アセット生成（gen-favicon.js + 出力ファイル + public 配置）が未実装。**実装の取りこぼしによるバグ**。

## 2. 判定根拠

1. design-system §7 が favicon / ブランドマークを「public-facing 必須」と明記しており、期待は SPEC に合致する（仕様検討漏れ revise ではない）。
2. 該当 SPEC（design-system §7）が存在するため、新機能 feature でもない。
3. HTML head wiring は実装済みだが、それが参照するアセット実体と生成スクリプトが欠落しており、現実が SPEC から乖離している（典型的なバグ）。
4. 期待は正当（ブランド表示は規約違反等ではない）ため却下 Won't Fix ではない。
5. 三項が明確に揃っており判定保留にもあたらない。

## 3. 対応 (remediation)

本バグの修正 = 欠落していた design-system §7 ブランドマーク scaffold の実行そのもの (O56 `recommend_when_missing` も「→ /flow:design Step 3 scaffold」と規定)。汎用 `/flow:fix` のバグ調査フローではなく **design Step 3 相当の brand-mark scaffold (Class A)** が適切なため、別 fix サブフォルダを作らず本セッション内で直接完遂した。

- **severity / scope**: medium（public-facing だが機能の致命的破壊ではない / 仕上げ品質）
- **実施内容**:
  1. design-system §7 のブランドマーク案（時計 + amber 扇形=時間配分/家計簿メタファ、violet #6C5CE7 + amber #FFC53D）を単一 SVG ソース `public/favicon.svg` 化
  2. `scripts/gen-favicon.mjs` + `npm run gen:favicon`（ImageMagick `convert`、O56 libraries に含まれる）で派生生成
  3. 派生: `favicon.ico`(16/32/48) / `apple-touch-icon.png`(180) / `icon-192.png` / `icon-512.png` / `icon-maskable-512.png` + `public/manifest.json`(icons[])
  4. `index.html` head に `favicon.ico` / `apple-touch-icon` / `theme-color` を追加 wiring
  5. 検証: 全 head 参照が public/ + dist/ で実ファイル解決（404 解消）、`npm run build` green

## 4. 横断的再発防止（ユーザー追加要望 2026-05-30）

> seiji「favicon が生成されない PJ が連発している。再発防止」

本 PJ 固有の修正（§3）とは別に、**複数 PJ で繰り返す構造的問題**として再発防止策を別途立てる。
根本パターン: **HTML head に favicon/manifest の wiring は書かれるが、派生アセット生成（gen-favicon 相当）が実装フェーズで取りこぼされ、参照だけ残って 404 する**。
視覚レビュー（flow:design の headless スクショ）は画面内を撮るためタブ favicon の欠落を検知できない。

### 実施した再発防止策 (CF-20260530-001、ユーザー承認済)

`O56_brand_mark_favicon_pwa_app_icon` は既存で 3 層防御 (design scaffold / release 3.2b / audit #4) を持つが、それでも連発漏れする構造原因を 2 点特定:
1. design が §7 に enumerate しつつ scaffold を「実装時」に**先送り**し、tdd/release が拾わず wiring だけ残って 404。
2. audit/release ゲートが **grep substring** (`required_signals`) なので `index.html` の `href="/favicon.svg"` 参照 1 行で AND マッチが通り **wired-but-missing (参照のみ・実ファイル 404)** を見逃す。grep は「HTML 参照」と「ファイル実在」を区別できない (CF-018 の grep 化が O56 notes の「HTML head 1 行で実装ありになる罠」を逆に再導入していた)。

対策 (flow-data SoT + 消費側コマンドに配線):
- **`perspectives.md O56`**: `detect.existence_verification` (HTML head の rel=icon/manifest/apple-touch-icon の href + manifest icons の root-relative path を publicDir/ビルド出力で実ファイル解決チェック) を追加 + 「scaffold 先送り禁止」(design 時に即生成 or tracked task 化) を明記。
- **`audit.md #4 項目3.5`**: grep AND マッチ通過後も実在チェックを必須併走、参照あり×不在 = High finding。
- **`release.md §3.2b 手順2.5`**: ls/grep を独立判定せず HTML 参照×ファイル実在をクロス参照、wired-but-missing を deploy 保留対象に明記。
- 教訓: **grep substring は原理的に 404 を検知不能**。必ず path-resolution の実在チェックと併用する。

## 5. 関連

- クレーム原文: `./000_CLAIM_REPORT.md`
- 基準 SPEC: `../design-system.md §7`
- 対応: in-session ブランドマーク scaffold (別 fix サブフォルダなし、§3 参照)
- 再発防止 SoT: `~/.claude/flow-data/perspectives.md` O56 / `commands/audit.md` #4 項目3.5 / `commands/release.md` §3.2b 手順2.5
