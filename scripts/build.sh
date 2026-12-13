#!/usr/bin/env bash
# Build the frontend with Vite and package frontend + backend into ./build.
# ./build is what the CI pipeline uploads as the "app-build" artifact.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> Building frontend"
npx vite build frontend

echo "==> Packaging application into ./build"
rm -rf build
mkdir -p build/frontend
cp -r backend build/backend
rm -rf build/backend/tests
cp -r frontend/dist build/frontend/dist
true
cp package.json package-lock.json build/

echo "build: $(date -u +%Y-%m-%dT%H:%M:%SZ) commit: ${GITHUB_SHA:-local}" > build/BUILD_INFO.txt
echo "==> Build complete:"
find build -maxdepth 2 | sort
