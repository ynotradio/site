# Public site

The Astro app that will replace the PHP site. The plan is in [Chapter 21](../../docs/payload-migration/21-public-site-plan.md).

```
src/components/   One .astro file per component, with a matching .stories.ts
src/content/      Payload queries. The only place that may import `payload`
src/layouts/      Page shell
src/pages/        Routes. They fetch content and pass it to components as props
src/lib/          Helpers with no Payload or Astro dependency
src/scripts/      Browser code, also without Astro
```

- **Components take props and don't fetch**, so every one renders in Storybook without a database. ESLint enforces this, and keeps Astro and Netlify out of `content`, `lib` and `scripts`.
- **Stories are the component tests.** Put assertions in a story's `play` function. `test:storybook` runs them in Chromium with accessibility checks, and CI blocks on failures.
- **`smoke/run.sh` requests every page** of the built site from a seeded local database. CI runs it. A new route fails it until you add the route to `smoke/pages.smoke.mjs`.
- **Queries go through `payloadClient()`**, which can only find content and leaves out drafts. Collections with their own `status` field (polls, Top 11, Madness) still need a filter. ESLint rejects other ways to reach Payload.
- **CSS comes from `src/style/`** at the repo root, shared with the PHP site.

## Porting a page

1. Add a query to `src/content/` with the same filters and order as its PHP model in `src/models/implementations/`.
2. Add components and stories to `src/components/<page>/`.
3. Add the route to `src/pages/` and to `PORTED_ROUTES` in `src/lib/site.ts`, which switches links from PHP to this app.
4. Compare it with PHP: `yarn workspace @ynotradio/site parity /concerts`. This checks text, links and images, and needs both sites on the same data.

## What a big change touches

| Change        | Rewrite                                                                                                                 | Keep                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Redesign      | `components`, `layouts`, the CSS, and image sizes and date formats in `content`                                         | Queries, addresses, redirects                       |
| Leave Astro   | `components`, `layouts`, `pages`, `middleware.ts`, `astro.config.mjs` and the Storybook setup                           | `content`, `lib`, `scripts`, the CSS                |
| New host      | The adapter in `astro.config.mjs`, `netlify.toml`, the cache header in `lib/caching.ts`, the import in both smoke tests | Everything else                                     |
| Leave Payload | The queries in `content` and `content/richText.ts`                                                                      | The types `content` exports, and all that uses them |

Before a redesign:

- **Copy the CSS out of `src/style/`** if PHP is still running, because PHP uses the same files.
- **Check the custom pages.** Their HTML is stored in Payload, and much of it has tables, `<center>` and inline styles made for the current design. Write new pages as rich text, which has no styling of its own.

In every case, `smoke/run.sh` should pass again without changing the addresses or text it looks for, unless you meant to change them.

## Environment

| Variable                                         | Purpose                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `DATABASE_URI`, `DATABASE_SSL`, `PAYLOAD_SECRET` | Payload's Local API. Use a read-only database role when deployed               |
| `CLOUDINARY_*`                                   | `payload.config.ts` needs all three in production. Only the cloud name is used |
| `PREVIEW_PASSWORD`                               | Password for the deployed preview. Without it, every request gets a 401        |
| `PUBLIC_SITE_LIVE`                               | `true` removes the password and the `noindex` header, and turns on caching     |
| `LEGACY_SITE_URL`                                | Where links to unported pages go. Defaults to `https://www.ynotradio.net`      |

`astro dev` skips the password. The build fails if `PUBLIC_SITE_LIVE` is `true` while `LEGACY_SITE_URL` is `www` or unset, because `www` will be this site.

## Netlify

The site has its own Netlify project, `ynotradio-site`, separate from the admin's. It serves `next.ynotradio.net`. Pull requests don't get deploy previews.

- **Package directory:** `apps/site`, which makes Netlify read `apps/site/netlify.toml`. Leave the base directory empty.
- **Environment:** set the variables above in the Netlify dashboard. Functions can't read variables from `netlify.toml`.
- **`NODE_ENV=production`** keeps Payload from trying to change the schema. It also makes Yarn skip build tools, so `YARN_FLAGS=--production=false` is set too.
- **Database:** the `site_ro` role on Neon's production branch. It can only read the tables that `src/content/` queries. Never give this project a role that can write or run migrations.

A page that queries a new table fails until the role can read it. Run this as the database owner, in production:

```sql
GRANT SELECT ON
  ads, artists, artists_rels, cdoftheweek, concerts, concerts_rels, djs, djs_rels, media,
  modern_rock_madness_groups, modern_rock_madness_groups_rels, modern_rock_madness_matches,
  modern_rock_madness_tournaments, ondemand, ondemand_rels, pages, people, posts, records, shows,
  songs, top11_contests, top11_contests_entries, top11_contests_nominees, venues, year_end_polls,
  year_end_staff_picks, year_end_staff_picks_albums, year_end_staff_picks_songs
TO site_ro;
```

Leave out `users` and every table of votes or contestants.

Try the build locally with `netlify build --offline --filter @ynotradio/site`.
