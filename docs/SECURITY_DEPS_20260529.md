# 依存ライブラリ脆弱性スキャン結果

**スキャン日**: 2026-05-29
**対象**: package-lock.json
**スキャナ**: npm audit
**生成元**: /flow:secure --phase=deps

## 1. サマリ
- 総検出: 17 件(Critical 0 / High 6 / Moderate 11 / Low 0)
- **すべて dev / build 依存**(production runtime バンドルに含まれない)
- `npm audit fix`(非 major)では解消せず、全件 major バージョン bump が必要

## 2. High(6 件、すべて dev/build)
| パッケージ | 経路 | 内容 | 判定 |
|---|---|---|---|
| @vercel/build-utils / @vercel/python-analysis / @vercel/node | devDep(@vercel/node 型 + ローカル build) | path-to-regexp backtracking / undici 乱数 / minimatch ReDoS | **accepted-risk**(dev/build のみ。本番 Vercel ランタイムは別、ローカル開発時のみ露出) |
| path-to-regexp / undici / minimatch | @vercel/node 推移依存 | 同上 | accepted-risk(同上) |

## 3. Moderate(11 件、すべて dev/build)
- esbuild / vite / vite-node / vitest / @vitest/mocker — **テスト・ビルドツール**(dev server のみ。本番非露出)
- drizzle-kit / @esbuild-kit/* — **マイグレーション生成 CLI**(ローカル実行のみ)
- ajv / smol-toml — 上記の推移依存

## 4. 判定と対応方針
- **Critical/High の production runtime 露出: なし**。本番デプロイの blocker ではない(個人 MVP)。
- High 6 件は **@vercel/node(dev/build)** 由来 → `npm audit fix --force`(major bump @vercel/node@4)は破壊的変更リスク。**dependabot(weekly、設定済)で追従**し、安定版が出たら PR で更新。
- vite/vitest の major bump(vite6/vitest4)は別途まとめて検討(現状 dev-only で実害低)。
- **再評価タイミング**: スケール時 / 公開トラフィック増時 / dependabot PR 受領時。

## 5. 自動更新メカニズム
- [x] dependabot(`.github/dependabot.yml`、weekly、security alerts 含む)設定済
- [x] CI(`npm test` + `npm run build`)で破壊検知
