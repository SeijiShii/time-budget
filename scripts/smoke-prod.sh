#!/usr/bin/env bash
# post-deploy スモーク (O51 関数起動 / O22 認証 happy-path)。引数: 公開 URL。
set -uo pipefail
URL="${1:?usage: smoke-prod.sh <url>}"
GUEST="guest_smoke_$(date +%s 2>/dev/null || echo x)"
pass=0; fail=0
check() { # name expected actual
  if [ "$2" = "$3" ]; then echo "✅ $1 ($3)"; pass=$((pass+1)); else echo "❌ $1 (期待 $2 / 実際 $3)"; fail=$((fail+1)); fi
}
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

echo "▶ smoke: $URL"
check "GET / (static)" 200 "$(code "$URL/")"
# O51: 関数が起動するか (500=ERR_MODULE_NOT_FOUND の罠 / 200 or 401=起動済)
A=$(code -H "x-guest-id: $GUEST" "$URL/api/activities")
echo "· /api/activities → $A"
[ "$A" = 500 ] && { echo "❌ O51: /api/activities 500 = 関数起動失敗(ERR_MODULE_NOT_FOUND の可能性)"; fail=$((fail+1)); }
# O22: guest header で 200 (ゲスト認証 happy-path)
check "O22 GET /api/activities (guest)" 200 "$A"
R=$(code -H "x-guest-id: $GUEST" "$URL/api/review?from=2026-05-01&to=2026-05-31")
check "O22 GET /api/review (guest)" 200 "$R"
echo "---"
echo "pass=$pass fail=$fail"
[ $fail -eq 0 ]
