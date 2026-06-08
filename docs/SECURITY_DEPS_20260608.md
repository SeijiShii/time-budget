# セキュリティ監査 (release-pre) — 2026-06-08

**実行**: /flow:auto §3.0c release-pre 必須監査 後半 (/flow:secure 相当)
**scope**: deps (L4) + 新 endpoint 設計レビュー (L1)

## L4 依存スキャン
- `npm audit --omit=dev`: **found 0 vulnerabilities**。
- service-info 実装で新規パッケージ追加なし (既存 drizzle-orm / @vercel/node を再利用)。lockfile は favicon/e2e 等の既存変更のみ、新規 CVE なし。

## L1 新 endpoint 設計レビュー: `GET /api/hub/service-info` (O48)
| 観点 | 評価 |
|---|---|
| 認可 (O23) | HUB 共通シークレット `HUB_SERVICE_INFO_SECRET` (Bearer)。欠落/不一致/env未設定すべて 401 (fail-safe)。公開ヘルスと分離。ユーザーデータ非返却 (集計のみ) |
| 入力検証 (O24) | 入力なし (ヘッダのみ)。パスは固定定数 |
| 秘密管理 (O25) | server-only env。レスポンス/ログに secret・PII を出さない (U16 テストで実証) |
| PII ログ (O26) | collect は集計値のみ (count/sum)、user_id は count(distinct) のみ。PII 非含 |
| SSRF | `iconUrl` はハードコード定数 (`https://time-budget.givers.work/favicon.svg`)、ユーザー入力なし → SSRF surface なし |
| Info | secret 比較が非定時間 (`!==`)。共通固定シークレット・per-user 列挙なしのため実害極小 (fleet 共通パターン)。任意で timingSafeEqual 化可 |

→ **Critical/High なし**。

## 既存 SEC 論点 (concept §8)
- SEC-001/002/003 (O23/O24/O26): `accepted-as-requirement` (NFR 注記、非ブロッカー)。
- SEC-004 (VITE_ 秘密混入): VITE_ var は publishable/DSN のみ、秘密は server-only 確認済 (Medium, open 維持)。
- SEC-005 (rate-limit/webhook sig): webhook 署名は実装済。rate-limit は post-launch 検討 (Medium, open 維持)。

## 判定
**release-pre secure PASS** (Critical 0 / High 0)。deps clean、新 endpoint 設計 clean。
