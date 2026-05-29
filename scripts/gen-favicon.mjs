#!/usr/bin/env node
/**
 * ブランドマーク派生生成 (design-system §7 / perspectives O56)
 *
 * 単一ソース public/favicon.svg から favicon / PWA app icon の派生を生成する。
 * デザイン変更時は public/favicon.svg を編集して `npm run gen:favicon` で再生成。
 *
 * 依存: ImageMagick (`convert`)。sharp + to-ico でも代替可 (§7)。
 * 生成物はすべて public/ に出力し、git にコミットする (静的配信)。
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");
const src = join(pub, "favicon.svg");
const VIOLET = "#6C5CE7"; // --color-primary (maskable/apple の余白塗り)

if (!existsSync(src)) {
  console.error(`[gen-favicon] ソース不在: ${src}`);
  process.exit(1);
}

/** convert ラッパ */
const run = (args) => execFileSync("convert", args, { stdio: "inherit" });

const tasks = [
  // modern ブラウザタブ / PWA 用 (角丸タイル・透過コーナー)
  { label: "icon-192.png", args: ["-background", "none", src, "-resize", "192x192", join(pub, "icon-192.png")] },
  { label: "icon-512.png", args: ["-background", "none", src, "-resize", "512x512", join(pub, "icon-512.png")] },
  // legacy ブラウザタブ (multi-resolution ico)
  { label: "favicon.ico", args: ["-background", "none", src, "-define", "icon:auto-resize=16,32,48", join(pub, "favicon.ico")] },
  // iOS ホーム画面 (透過なし・全面塗り、iOS が独自に角丸マスクするため)
  { label: "apple-touch-icon.png", args: ["-background", VIOLET, src, "-resize", "180x180", "-flatten", join(pub, "apple-touch-icon.png")] },
  // Android maskable (safe-area: 主役は中央 80% に収める、余白は violet 全面塗り)
  { label: "icon-maskable-512.png", args: ["-background", VIOLET, src, "-resize", "512x512", "-flatten", join(pub, "icon-maskable-512.png")] },
];

for (const t of tasks) {
  process.stdout.write(`[gen-favicon] ${t.label} ... `);
  run(t.args);
  console.log("ok");
}
console.log("[gen-favicon] 完了");
