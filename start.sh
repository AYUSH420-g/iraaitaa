#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
MODE="${1:-dev}"

if [ ! -d "$BACKEND_DIR" ] || [ ! -d "$FRONTEND_DIR" ]; then
  echo "Error: expected backend/ and frontend/ directories under $SCRIPT_DIR" >&2
  exit 1
fi

if [ ! -d "$BACKEND_DIR/node_modules" ]; then
  echo "Installing backend dependencies..."
  (cd "$BACKEND_DIR" && npm install)
fi

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  echo "Installing frontend dependencies..."
  (cd "$FRONTEND_DIR" && npm install)
fi

BACKEND_PID=""
cleanup() {
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

case "$MODE" in
  dev)
    echo "Starting Iraaitaa backend (dev) and frontend (dev)..."
    (cd "$BACKEND_DIR" && npm run dev) &
    BACKEND_PID=$!
    (cd "$FRONTEND_DIR" && npm run dev)
    ;;
  prod|--prod)
    echo "Building frontend and starting Iraaitaa backend + frontend (prod)..."
    (cd "$FRONTEND_DIR" && npm run build)
    (cd "$BACKEND_DIR" && npm run start) &
    BACKEND_PID=$!
    (cd "$FRONTEND_DIR" && npm run start)
    ;;
  *)
    echo "Usage: ./start.sh [dev|prod]" >&2
    exit 1
    ;;
esac
