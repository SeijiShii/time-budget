#!/usr/bin/env bash
# dev サーバー停止 (O36)
pkill -f "vercel dev" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
echo "stopped dev servers"
