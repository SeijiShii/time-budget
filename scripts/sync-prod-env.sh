#!/usr/bin/env bash
# .env.production.local の値を Vercel production env に冪等同期 (CF-20260528-008/013)。
# 秘密値はシェル履歴に残さず stdin 経由。user が .env.production.local を埋めた後に実行する。
set -euo pipefail
cd "$(dirname "$0")/.."
F=".env.production.local"
[ -f "$F" ] || { echo "❌ $F がありません。本番 live キーを記入してください。"; exit 1; }

while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in ''|\#*) continue ;; esac          # 空行/コメント行スキップ
  key="${line%%=*}"
  val="${line#*=}"
  val="$(printf '%s' "$val" | sed -E 's/[[:space:]]+#.*$//')"  # 空白+# のインラインコメント除去
  val="$(printf '%s' "$val" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"
  [ -z "$key" ] && continue
  if [ -z "$val" ]; then
    echo "· $key 空 → prod から削除"
    vercel env rm "$key" production -y >/dev/null 2>&1 || true
    continue
  fi
  vercel env rm "$key" production -y >/dev/null 2>&1 || true
  printf '%s' "$val" | vercel env add "$key" production >/dev/null
  echo "· $key 同期 (…${val: -4})"
done < "$F"
echo "✅ production env 同期完了"
