# Public site

The Astro app that will replace the PHP site. The plan is in [Chapter 21](../../docs/payload-migration/21-public-site-plan.md).

```
src/components/   One .astro file per component, with a matching .stories.ts
src/content/      Payload queries. The only place that may import `payload`
src/layouts/      Page shell
src/pages/        Routes. They fetch content and pass it to components as props
src/lib/          Helpers with no Payload or Astro dependency
```

- **Components take props and don't fetch**, so every one renders in Storybook without a database.
- **Stories are the component tests.** Put assertions in a story's `play` function. `test:storybook` runs them in Chromium with accessibility checks, and CI blocks on failures.
- **`smoke/run.sh` requests every page** of the built site from a seeded local database. CI runs it. A new route fails it until you add the route to `smoke/pages.smoke.mjs`.
- **Queries go through `payloadClient()`**, which can only find content and leaves out drafts. Collections with their own `status` field (polls, Top 11, Madness) still need a filter. ESLint rejects other ways to reach Payload.
- **CSS comes from `src/style/`** at the repo root, shared with the PHP site.

## Porting a page

1. Add a query to `src/content/` with the same filters and order as its PHP model in `src/models/implementations/`.
2. Add components and stories to `src/components/<page>/`.
3. Add the route to `src/pages/` and to `PORTED_ROUTES` in `src/lib/site.ts`, which switches links from PHP to this app.
4. Compare it with PHP: `yarn workspace @ynotradio/site parity /concerts`. This checks text, links and images, and needs both sites on the same data.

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

The site has its own Netlify project, separate from the admin's.

- **Package directory:** `apps/site`, which makes Netlify read `apps/site/netlify.toml`. Leave the base directory empty.
- **Environment:** set the variables above in the Netlify dashboard. Functions can't read variables from `netlify.toml`.
- **Database:** use a read-only role limited to the tables `src/content/` queries. Never give this project a role that can write or run migrations.

Try the build locally with `netlify build --offline --filter @ynotradio/site`.
