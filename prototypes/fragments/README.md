# Fragment prototypes: PHP shell + HTML fragments

Prototype of the iterative migration path discussed in
[Chapter 14](../../docs/payload-migration/14-frontend-framework-evaluation.md#in-place-migration-iterating-while-php-stays-live):
a Netlify app renders each page's body as an HTML fragment, and the PHP site
keeps its header, footer and sidebar and stitches the fragment in, one page at
a time. When every page body (and finally the shell) comes from the new app,
DNS moves and PHP is retired.

The same page, `/concerts`, is built twice:

| Prototype      | Renders                                                                            | Data freshness                            | Stitching                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `astro/`       | Per request (SSR, `export const partial = true`)                                   | Live                                      | PHP fetches it server-side                                                                                 |
| `htmx/` (11ty) | At build time, to a static `fragments/concerts.html`; htmx loads it in the browser | Rebuild on publish (Payload → build hook) | PHP fetches it server-side, or htmx fetches it in the browser via `/fragment.php` (`FRAGMENT_MODE=client`) |

Both render the same view-model, `shared/concerts.mjs`, which reads Payload's
REST API and reproduces `PostgresConcert::getUpcoming()` and the formatting in
`src/concerts.php`.

## PHP side

- `src/lib/Fragment.php`: `Fragment::render('concerts', $_ENV, $legacy)` echoes
  the fragment or, if the renderer is down, slow (300 ms connect / 1.5 s total)
  or returns non-200, runs the existing PHP code. **Off unless
  `FRAGMENT_BASE_URL` is set**, so production is unaffected.
- `src/fragment.php`: same-origin proxy for htmx, so no CORS is needed.
  Only names in `Fragment::ALLOWED` can be requested.
- `src/concerts.php`: the existing body is wrapped as the fallback.

## Run it

```bash
# Postgres + PHP (http://localhost:8080) and Payload (http://localhost:3000)
docker compose up -d postgres phpfpm apache
yarn payload:migrate && yarn tsx --import ./bin/preload-nextenv-fix.mjs bin/seed-payload.ts
yarn dev

# Astro, SSR on :4321
cd prototypes/fragments/astro && npm install && npm run build
PAYLOAD_URL=http://localhost:3000 npm start

# 11ty + htmx, static build served on :8081
cd prototypes/fragments/htmx && npm install
PAYLOAD_URL=http://localhost:3000 npm run build
python3 -m http.server 8081 --bind 0.0.0.0 --directory _site
```

Then point PHP at one of them in `src/.env.local`. The PHP container reaches
the host through the Docker bridge gateway (`docker network inspect site_app-tier`):

```bash
FRAGMENT_BASE_URL=http://172.18.0.1:4321          # Astro

FRAGMENT_BASE_URL=http://172.18.0.1:8081          # 11ty
FRAGMENT_PATH_SUFFIX=.html
FRAGMENT_MODE=client                              # optional: htmx loads it in the browser
```

Each fragment starts with `<!-- fragment: concerts (astro|11ty) -->`, so view
source shows which renderer produced the page.

## Results (2026-12-03, local)

- Both fragments produce the same table markup as the PHP page (compared after
  normalising whitespace and comments), and the pages look identical.
- Stopping the renderer falls back to the PHP rendering with no visible change
  (~30 ms when the connection is refused).
- Client mode: one extra same-origin request (`/fragment.php?name=concerts`);
  the table appears after htmx loads, so there's a brief "Loading…" state.

## Not covered yet

- Deploying either renderer to Netlify (`@astrojs/netlify` for Astro; the
  11ty site needs a Payload `afterChange` → Netlify build hook).
- CDN caching in front of the Astro fragment (`Netlify-CDN-Cache-Control` is
  already set) and its effect on PHP response time.
- Personalised fragments (signed visitor identity from PHP), forms, and the
  final step: rendering the shell itself.
