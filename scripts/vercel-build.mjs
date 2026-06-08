/**
 * Build Output API ビルダー (CF-20260529-013, perspectives O51)。
 * api/ 関数は @/ alias + 拡張子なし相対 import を(推移的に)使うため、Vercel zero-config では
 * ERR_MODULE_NOT_FOUND になる。各関数を esbuild で self-contained .mjs に bundle し、
 * .vercel/output/ を自前生成する。deploy は `vercel deploy --prebuilt --prod`(deploy-prod.sh)。
 */
import { build } from 'esbuild';
import { cpSync, mkdirSync, writeFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { vcConfigObject } from './vercel-fn-config.mjs';

const root = dirname(fileURLToPath(import.meta.url)) + '/..';
const OUT = join(root, '.vercel/output');

// 1) static (vite build)
console.log('▶ vite build');
execSync('npx vite build', { cwd: root, stdio: 'inherit' });
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'static'), { recursive: true });
cpSync(join(root, 'dist'), join(OUT, 'static'), { recursive: true });

// 2) api 関数を列挙(_lib は除外)
function findApi(dir) {
  const out = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e === '_lib') continue;
      out.push(...findApi(p));
    } else if (e.endsWith('.ts')) {
      out.push(p);
    }
  }
  return out;
}
const apiDir = join(root, 'api');
const entries = findApi(apiDir);

// 3) 各関数を bundle(@/ → src を全 inline、esm、node)
for (const entry of entries) {
  const rel = relative(apiDir, entry).replace(/\.ts$/, ''); // e.g. activities/index, activities/[id]
  const funcDir = join(OUT, 'functions/api', `${rel}.func`);
  mkdirSync(funcDir, { recursive: true });
  await build({
    entryPoints: [entry],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    outfile: join(funcDir, 'index.mjs'),
    alias: { '@': join(root, 'src') },
    banner: { js: "import { createRequire as _cr } from 'module'; const require = _cr(import.meta.url);" },
    logLevel: 'warning',
  });
  // 生 body 必須ルート (Stripe webhook) は shouldAddHelpers:false (CF-20260607-001)。設定は vercel-fn-config.mjs が SoT。
  writeFileSync(
    join(funcDir, '.vc-config.json'),
    JSON.stringify(vcConfigObject(rel), null, 2),
  );
}
console.log(`▶ bundled ${entries.length} api functions`);

// 4) routing config (dynamic [id] → query、SPA fallback)
const routes = [
  // 動的セグメント: /api/x/:id → functions/api/x/[id]
  { src: '^/api/activities/([^/]+)$', dest: '/api/activities/[id]?id=$1' },
  { src: '^/api/entries/([^/]+)$', dest: '/api/entries/[id]?id=$1' },
  { handle: 'filesystem' },
  // SPA fallback(/api/ 以外)
  { src: '^/(?!api/).*$', dest: '/index.html' },
];
writeFileSync(join(OUT, 'config.json'), JSON.stringify({ version: 3, routes }, null, 2));
console.log('▶ .vercel/output ready (Build Output API v3)');
