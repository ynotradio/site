#!/usr/bin/env bash
# Fills an empty local database, builds the site, and requests every page from it.
#   DATABASE_URI=postgresql://user:password@localhost:5432/empty_db apps/site/smoke/run.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."

case "${DATABASE_URI:-}" in
  *@localhost:* | *@127.0.0.1:*) ;;
  *) echo "DATABASE_URI must be a local database. This script writes to it." >&2; exit 1 ;;
esac
unset DATABASE_URL POSTGRES_URL
export DATABASE_SSL=disable PAYLOAD_SECRET=smoke-test-only PREVIEW_PASSWORD=smoke-test-only
export CLOUDINARY_CLOUD_NAME=demo CLOUDINARY_API_KEY=unused CLOUDINARY_API_SECRET=unused
unset PUBLIC_SITE_LIVE LEGACY_SITE_URL

run_ts() { yarn -s tsx --import ./bin/preload-nextenv-fix.mjs "$@"; }

yarn -s payload:migrate
run_ts bin/seed-payload.ts
run_ts bin/seed-site-smoke.ts
yarn -s workspace @ynotradio/site build
NODE_ENV=production node --test apps/site/smoke/pages.smoke.mjs apps/site/smoke/outage.smoke.mjs
