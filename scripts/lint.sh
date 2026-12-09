#!/usr/bin/env bash
# Lint the frontend and backend with ESLint. Exits non-zero on any lint error.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "==> Linting frontend and backend"
npx eslint . --max-warnings=0
echo "==> Lint passed"
