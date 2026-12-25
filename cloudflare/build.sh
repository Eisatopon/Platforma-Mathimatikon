#!/bin/bash
# Builds the platform and collects it, with the root files, into cloudflare/dist as it is served.
set -euo pipefail
cd "$(dirname "$0")/../frontend"
# A download can fail for a moment: try each installation up to three times.
install() {
  for attempt in 1 2 3; do
    npm install --legacy-peer-deps --no-audit --no-fund "$@" && return 0
    echo "npm install failed (attempt $attempt of 3)" >&2
    sleep 5
  done
  return 1
}
install
install --no-save ajv@8.17.1 ajv-keywords@5.1.0
CI=false PUBLIC_URL=/platforma REACT_APP_BACKEND_URL=https://platforma-mathimatikon.onrender.com npm run build
cd ../cloudflare
rm -rf dist
mkdir dist
cp -R ../frontend/build dist/platforma
cp robots.txt _headers dist/
