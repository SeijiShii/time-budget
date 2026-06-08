// raw-body 整合ガード (CF-20260608-002): raw-body を読む webhook ハンドラが
// shouldAddHelpers:false (= RAW_BODY_ROUTES) になっているかをデプロイ前に静的検証する。
// 不整合 = Vercel ランチャが body を事前消費 → Stripe 署名検証が壊れ live 課金が DB 無記録 (CF-20260607-001)。
// #3.6 の live スモークは webhook イベント着信が要るため、ここで「入れ忘れ」をビルド段で機械検出する。
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { vcConfigObject } from './vercel-fn-config.mjs';

const root = dirname(fileURLToPath(import.meta.url)) + '/..';
const apiDir = join(root, 'api');

// raw-body を読む = 生バイト保持が必須 (shouldAddHelpers:false であるべき)。
const RAW_BODY_SIGNALS = [
  'stripe-signature',
  'constructEvent',
  'readRawBody',
  "req.on('data')",
  'for await (const chunk of req)',
];
// helpers 前提コード (shouldAddHelpers:false だと undefined になる)。
const HELPER_SIGNALS = ['req.body', 'res.json(', 'res.status('];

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

// コメント行 (// , * , /* ) を除外する — 説明コメント中の `req.body` 等を signal と誤検出しないため。
function stripComments(src) {
  return src
    .split('\n')
    .filter((line) => {
      const t = line.trim();
      return !(t.startsWith('//') || t.startsWith('*') || t.startsWith('/*'));
    })
    .join('\n');
}

let failed = false;
for (const entry of findApi(apiDir)) {
  const rel = relative(apiDir, entry).replace(/\.ts$/, '');
  const src = stripComments(readFileSync(entry, 'utf8'));
  const isRawBody = RAW_BODY_SIGNALS.some((s) => src.includes(s));
  const helpers = vcConfigObject(rel).shouldAddHelpers;
  if (isRawBody && helpers) {
    console.error(
      `❌ ${rel}: raw-body を読むのに shouldAddHelpers:true。署名検証が壊れます。` +
        ` scripts/vercel-fn-config.mjs の RAW_BODY_ROUTES に '${rel}' を追加してください。`,
    );
    failed = true;
  }
  if (!helpers && HELPER_SIGNALS.some((s) => src.includes(s))) {
    console.error(
      `⚠ ${rel}: RAW_BODY_ROUTES 指定だが helpers 前提コード (req.body / res.json / res.status) を使用。` +
        ` 生 req/res (res.statusCode + res.end) に書き換えてください。`,
    );
    failed = true;
  }
}
if (failed) {
  console.error('raw-body 整合ガード: 不整合あり (deploy blocker)');
  process.exit(1);
}
console.log('   OK (raw-body 整合)');
