# Project Status - Y-Not Radio Site

**Last Updated:** December 2026

## Current State

The legacy PHP public site remains in production. All editorial content lives in Payload CMS backed by PostgreSQL/Neon, and the PHP site reads only that database. The legacy control panel (`/cp`) and the MySQL code paths are gone (#933).

## Production Content Sources

| Area                        | Source           | Notes                       |
| --------------------------- | ---------------- | --------------------------- |
| Ads                         | Payload/Postgres | Managed in Payload          |
| CD of the Week              | Payload/Postgres | Managed in Payload          |
| Concerts                    | Payload/Postgres | Managed in Payload          |
| DJs                         | Payload/Postgres | Managed in Payload          |
| Music records/songs         | Payload/Postgres | Managed in Payload          |
| On Demand                   | Payload/Postgres | Managed in Payload          |
| Schedule                    | Payload/Postgres | Managed in Payload          |
| Stories                     | Payload/Postgres | Managed as Posts in Payload |
| Custom text pages           | Payload/Postgres | Managed as Pages in Payload |
| Modern Rock Madness         | Payload/Postgres | Admin tools live in Payload |
| Top 11                      | Payload/Postgres | Managed in Payload          |
| Year End Poll / Staff Picks | Payload/Postgres | Managed in Payload          |

## Completed

- Payload CMS is deployed on Netlify with PostgreSQL/Neon and Cloudinary media storage.
- Core editorial collections are implemented and populated.
- Legacy PHP read models are cut over to Payload/Postgres for migrated content.
- Modern Rock Madness collections, voting, live match admin, and bracket tooling are in production.
- Historical import and integrity scripts completed the one-time migration/cleanup work.
- Nightly content imports and integrity checks are retired; the Buildkite pipeline remains as a no-op placeholder.

## Remaining Work

1. Move the e2e docker stack and specs off MySQL, then shut down the production MySQL server after a final dump.
2. Build the public site as a separate Astro app that reads through Payload's Local API, in an Nx monorepo. See [Chapter 21](payload-migration/21-public-site-plan.md). An interim `/concerts` page in the Payload app is live behind a login at `next.ynotradio.net` (#973).

## Current Admin URLs

- Payload admin production app: `https://ynotradio-admin.netlify.app/admin`

## Current Validation

Before pushing code, run:

```bash
source bin/agent-helpers/bootstrap.sh
yarn lint
yarn test
yarn build
```

Run `yarn test:e2e` for UI/API/e2e changes.
