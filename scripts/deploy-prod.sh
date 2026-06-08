#!/usr/bin/env bash
# 本番デプロイ (CF-20260529-013): env 同期 → Build Output API ビルド → handler 検証 → --prebuilt deploy。
# ⚠️ `vercel deploy --prod`(--prebuilt なし)/ `vercel build` は使わない(@vercel/node 二重ビルドで bundle 無効化)。
set -euo pipefail
cd "$(dirname "$0")/.."

echo "① production env 同期"
bash scripts/sync-prod-env.sh

echo "② Build Output API ビルド (esbuild bundle)"
rm -rf .vercel/output
node scripts/vercel-build.mjs

echo "③ handler 検証 (O51: 生 api/*.js が残れば二重ビルドの罠)"
if find .vercel/output/functions -name '*.js' | grep -q .; then
  echo "❌ 生 .js handler を検出。bundle されていません (ERR_MODULE_NOT_FOUND の罠)"; exit 1
fi
echo "   OK (全 handler が .mjs bundle)"

echo "③.5 raw-body 整合ガード (CF-20260608-002: raw-body webhook が shouldAddHelpers:false か)"
node scripts/check-raw-body.mjs

echo "④ vercel deploy --prebuilt --prod"
vercel deploy --prebuilt --prod
