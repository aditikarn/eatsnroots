#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/aditikarn/eatsnroots.git"
APP_DIR="${APP_DIR:-eatsnroots}"
BRANCH="${BRANCH:-main}"
HOST_PORT="${HOST_PORT:-4001}"

echo "==> Eats nRoots VPS Docker Deployment"

if ! command -v git >/dev/null 2>&1; then
  echo "Error: git is not installed. Install with: sudo apt update && sudo apt install -y git"
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker is not installed. Install with: sudo apt update && sudo apt install -y docker.io docker-compose-v2"
  exit 1
fi

if docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE_CMD="docker-compose"
else
  echo "Error: docker compose plugin is not installed."
  exit 1
fi

# Clone on first run, or pull latest changes when run inside or outside the repo
if [ -f "docker-compose.yml" ] && [ -d ".git" ]; then
  echo "==> Updating existing repository in $(pwd)..."
  git fetch origin "$BRANCH"
  git checkout "$BRANCH"
  git pull --ff-only origin "$BRANCH"
elif [ -d "$APP_DIR/.git" ]; then
  echo "==> Updating existing repository in $APP_DIR..."
  cd "$APP_DIR"
  git fetch origin "$BRANCH"
  git checkout "$BRANCH"
  git pull --ff-only origin "$BRANCH"
else
  echo "==> Cloning $REPO_URL into $APP_DIR..."
  git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

echo "==> Building and starting Docker containers (host port ${HOST_PORT} -> container 4000)..."
HOST_PORT="$HOST_PORT" $COMPOSE_CMD up -d --build --remove-orphans

echo "==> Waiting for health check on http://127.0.0.1:${HOST_PORT}/api/health..."
for i in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${HOST_PORT}/api/health" >/dev/null 2>&1; then
    echo "==> Eats nRoots is LIVE on http://127.0.0.1:${HOST_PORT}!"
    $COMPOSE_CMD ps
    exit 0
  fi
  sleep 2
done

echo "Warning: Health check did not respond within 40s. Recent logs:"
$COMPOSE_CMD logs --tail=40
exit 1
