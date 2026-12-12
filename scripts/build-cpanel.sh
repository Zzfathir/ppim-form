#!/usr/bin/env bash
# Builds the cPanel upload package in a Linux container (Docker must be running):
#   scripts/build-cpanel.sh https://form.ppimalaysia.id
# Output: deploy/out/ppim-form-cpanel.zip (app.js + server/). See README "Deployment".
# NEXT_PUBLIC_* values are baked into the build and come from $ENV_FILE
# (default .env.supabase-cloud). No .env file goes into the package.
set -euo pipefail
cd "$(dirname "$0")/.."
APP_URL="${1:?usage: scripts/build-cpanel.sh https://your.app.url}"
ENV_FILE="${ENV_FILE:-.env.supabase-cloud}"
get() { sed -n "s/^$1=//p" "$ENV_FILE" | tr -d '\r'; }
SUPABASE_URL="$(get NEXT_PUBLIC_SUPABASE_URL)"
ANON_KEY="$(get NEXT_PUBLIC_SUPABASE_ANON_KEY)"
[ -n "$SUPABASE_URL" ] && [ -n "$ANON_KEY" ] || { echo "Missing NEXT_PUBLIC_SUPABASE_URL/ANON_KEY in $ENV_FILE" >&2; exit 1; }
mkdir -p deploy/out
SRC="$(pwd -W 2>/dev/null || pwd)"
MSYS_NO_PATHCONV=1 docker run --rm \
  -v "$SRC:/src:ro" -v "$SRC/deploy/out:/out" \
  -e NEXT_PUBLIC_SUPABASE_URL="$SUPABASE_URL" -e NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY" \
  -e NEXT_PUBLIC_APP_URL="$APP_URL" -e NEXT_OUTPUT=standalone -e NEXT_TELEMETRY_DISABLED=1 \
  node:22-bookworm bash -euo pipefail -c '
    mkdir /build && cd /src
    tar --exclude=./node_modules --exclude=./.next --exclude="./.env*" --exclude=./deploy/out \
        --exclude=./test-results --exclude=./.git --exclude="./supabase/.env" -cf - . | tar -xf - -C /build
    cd /build && npm ci --no-audit --no-fund --loglevel=error
    npx next build
    mkdir -p /pkg/server
    cp -rL .next/standalone/. /pkg/server/        # -L: zip files cannot hold symlinks
    cp -r public /pkg/server/ && cp -r .next/static /pkg/server/.next/static
    cp deploy/cpanel/app.js /pkg/
    find /pkg -name ".env*" -print -delete
    cd /pkg && rm -f /out/ppim-form-cpanel.zip
    python3 -c "import shutil; shutil.make_archive(\"/out/ppim-form-cpanel\", \"zip\", \"/pkg\")"
    du -sh /pkg /out/ppim-form-cpanel.zip'
echo "Package: deploy/out/ppim-form-cpanel.zip (built for $APP_URL)"
