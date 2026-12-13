#!/usr/bin/env bash
# Run the backend API test suite (Jest + Supertest). Exits non-zero if any test fails.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "==> Running tests"
npx jest --runInBand --ci
echo "==> Tests passed"
