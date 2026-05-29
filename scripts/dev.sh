#!/usr/bin/env bash
# ローカル開発起動 (O36)。vercel dev があれば API + フロントを一括起動、無ければ Vite のみ。
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env.local ]; then
  echo "⚠️  .env.local がありません。.env.example をコピーして実キーを入れてください:"
  echo "    cp .env.example .env.local"
fi

if command -v vercel >/dev/null 2>&1; then
  echo "▶ vercel dev (API + フロント) — http://localhost:3000"
  exec vercel dev
else
  echo "▶ vite (フロントのみ) — http://localhost:5173"
  echo "  (API も動かすには: npm i -g vercel && vercel dev)"
  exec npx vite
fi
