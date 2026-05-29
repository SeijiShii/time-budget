#!/usr/bin/env bash
# DEV CLI ツール env load 統合 launcher (CF-20260528-015)。
# 例: bash scripts/with-env.sh npm run db:migrate
# .env → .env.local → .env.development.local を dotenv 互換 parse で export(URL の & を壊さない)。
set -euo pipefail
cd "$(dirname "$0")/.."
for f in .env .env.local .env.development.local; do
  [ -f "$f" ] || continue
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in ''|\#*) continue ;; esac
    key="${line%%=*}"; val="${line#*=}"
    val="$(printf '%s' "$val" | sed -E 's/[[:space:]]+#.*$//; s/^[[:space:]]+//; s/[[:space:]]+$//')"
    [ -z "$key" ] && continue
    export "$key=$val"
  done < "$f"
done
exec "$@"
