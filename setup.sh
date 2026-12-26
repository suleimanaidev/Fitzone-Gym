#!/usr/bin/env bash
# FitZone Gym — Next.js one-command setup (Linux / macOS)
# Usage:
#   ./setup.sh          -> install + production build + start on http://localhost:3000
#   ./setup.sh --dev    -> install + start dev server on http://localhost:3000
set -e
cd "$(dirname "$0")"

echo "==> Checking Node.js version..."
if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js not found. Install Node.js 22.12+ (recommended: 24 LTS) from https://nodejs.org"
  exit 1
fi

NODE_VER="$(node -v | sed 's/^v//')"
MAJOR="${NODE_VER%%.*}"
REST="${NODE_VER#*.}"
MINOR="${REST%%.*}"
if [ "$MAJOR" -lt 22 ] || { [ "$MAJOR" -eq 22 ] && [ "$MINOR" -lt 12 ]; }; then
  echo "ERROR: Node.js v$NODE_VER detected. Next.js 15 setup needs Node.js 22.12+ (24 LTS recommended)."
  exit 1
fi
echo "    Node.js v$NODE_VER OK"

echo "==> Installing dependencies (npm install)..."
npm install --no-audit --no-fund

if [ "$1" = "--dev" ]; then
  echo "==> Starting dev server at http://localhost:3000 (Ctrl+C to stop)..."
  npm run dev
  exit 0
fi

echo "==> Building production bundle (npm run build)..."
npm run build

echo "==> Starting production server at http://localhost:3000 (Ctrl+C to stop)..."
echo "    Login: admin / admin123"
npm start
