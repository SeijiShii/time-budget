# クレーム判定: favicon が表示されない

- **claim id**: C20260530-001
- **実施日**: 2026-05-30
- **対象**: ../design-system.md （§7 アイコン & イラスト & ブランドマーク戦略）
- **基準 SPEC**: ../design-system.md §7（ブランドマーク = PWA / public-facing 必須）
- **クレーム内容**: favicon が表示されない
- **状態**: 解決済 (in-session ブランドマーク scaffold)
- **判定結果**: バグ (fix)
- **対応**: バグの修正 = 欠落していた design-system §7 ブランドマーク scaffold の実行。本セッション内で Class A scaffold として直接実施 (別 fix サブフォルダは作らず in-session 完遂):
  - `public/favicon.svg` (単一 SVG ソース、時計+amber 扇形=時間配分メタファ、violet #6C5CE7)
  - `scripts/gen-favicon.mjs` + `npm run gen:favicon` (ImageMagick 派生生成)
  - 派生: `favicon.ico` / `apple-touch-icon.png` / `icon-192.png` / `icon-512.png` / `icon-maskable-512.png`
  - `public/manifest.json` (icons[])
  - `index.html` head に favicon.ico / apple-touch-icon / theme-color を追加 wiring
  - 検証: 全 head 参照が public/ + dist/ で実ファイル解決 (404 解消)、`npm run build` green
- **横断再発防止**: O56 に `existence_verification` 追加 + audit #4 項目3.5 + release §3.2b 手順2.5 (CF-20260530-001、001_TRIAGE §4 参照)

## このフォルダに置くドキュメント

- `000_CLAIM_REPORT.md` — クレーム整理（期待 / 現実 / 文脈 / 影響 / 報告経路）
- `001_TRIAGE.md` — 判定レポート（種別判定 + 三項照合根拠 + 分岐先）

## 関連

- 過去類似 claim: なし
- 分岐先: ../fix_C20260530-001_20260530_favicon/
