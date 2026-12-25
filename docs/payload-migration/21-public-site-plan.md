# Chapter 21: Public Site Plan (Astro + Local API)

[← Back to Index](./README.md)

**Status:** Step 4 is next · **Decided:** December 2026

## Decision

The public site will be its own **Astro** app in this repo. It reads content through Payload's **Local API**, server-side. The repo becomes an **Nx** monorepo so the site and the admin can have separate dependencies, frontend technology and deploys.

This follows Payload's [official Astro example](https://github.com/payloadcms/payload/tree/main/examples/astro): a workspace where the Astro app imports the Payload app's config and calls `getPayload()`.

It replaces two earlier directions:

- **Public pages inside the Payload app** (`app/(site)`, #973). This is live at `next.ynotradio.net` as an interim step. Don't add pages to it.
- **PHP shell with Astro or 11ty + htmx fragments** (#969). Not going ahead.

The full framework comparison is in [Chapter 14](14-frontend-framework-evaluation.md).

## Why not the alternatives

| Alternative                | Reason                                                                                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REST or GraphQL            | The site would depend on the admin app being up. GraphQL and Payload's stock REST API also return raw documents, so the date, title and on-air rules would be rebuilt in the site. |
| Next.js in the Payload app | Ties the site to the admin's framework, dependencies and deploys.                                                                                                                  |
| 11ty + htmx                | 11ty queries at build time, so "today" and on-air content goes stale between builds. htmx can still be added to Astro if several features need partial updates.                    |

## Target layout

```
apps/admin    Payload + Next.js (at the repo root until step 6)
apps/site     Astro public site
src/          PHP, until it is retired (Chapter 17)
```

## Steps

1. **Spike: done, it works.** `/concerts` ran in Astro 7 on Netlify through the Local API with a read-only database login. 53 of 54 rows matched PHP. See [Spike results](#spike-results).
2. **Nx and Yarn workspaces: done.** The admin stays at the root, so CI, Docker and Netlify paths don't change. `yarn nx run-many -t lint test` runs every app. Nx Cloud and analytics are off in `nx.json`.
3. **`apps/site`: done.** It has the page shell and `/concerts`. [`apps/site/README.md`](../../apps/site/README.md) covers how to add a page and compare it with PHP.
4. **Separate Netlify project.** Move `next.ynotradio.net` to it.
5. **Remove `app/(site)`** from the admin, and drop `next.ynotradio.net` from the admin project's `PAYLOAD_CSRF`.
6. **Move the admin to `apps/admin`.** This touches CI, the Dockerfiles, `bin/` and `netlify.toml`.

Then migrate pages in the order given in [Chapter 14](14-frontend-framework-evaluation.md#recommended-pattern-page-by-page-replacement-behind-a-proxy): read-only pages first, Auth0-backed voting last.

## Spike results

What `apps/site` needs:

- **Yarn workspaces, with a `version` in `apps/site/package.json`.** Without them the build passes, but the Netlify function is missing `payload` and returns 500. Test the built function outside the repo to catch this.
- **JSX enabled in the Vite config.** `payload/src/features/embed/index.ts` re-exports a React component, so the Payload config pulls it in. Importing the server file directly would remove the need.
- **Cloudinary variables on the site project.** `payload.config.ts` throws in production without them. Only the cloud name is used, so the key and secret can be placeholders.
- **Its own ESLint setup.** The root config only covers files in the root `tsconfig.json`.

The one mismatched row has `<br>` in `ticketInfo`. PHP renders it as a line break, and the query functions from #973 print it as text. `apps/site` renders it as PHP does.

Not tested: building on Netlify (the spike was built locally and uploaded).

## Rules

- **Pages call shared query functions, never `payload.find()` directly.** The Local API skips access control by default, so those functions must filter to published content. ESLint enforces this in `apps/site`.
- **Only the admin project runs migrations.**
- **The site uses a read-only Neon role** and its own `PAYLOAD_SECRET`. Pages that write, such as voting, need a separate decision.
- **Both apps use the same Payload version.**
- **Schema changes are additive first.** Migrate, deploy the site, and drop old columns in a later release.
- **Preview access uses a shared password** until launch. Payload's login cookie doesn't work across hosts.
- **JavaScript stays within the [Chapter 14 guidelines](14-frontend-framework-evaluation.md#javascript-guidelines-for-the-redesign).**

## Missing before launch

Every public PHP page has a version in `apps/site`. These parts still depend on PHP or on a decision:

| Gap                                                           | Today                                                 | Needs                                                                  |
| ------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| Voting: Top 11, Year End Poll, Modern Rock Madness            | Pages show results and link to PHP to log in and vote | Auth0 in the site, and a way to write votes despite the read-only role |
| Contact form                                                  | Posts to PHP                                          | An email service, and spam protection                                  |
| Admin's Preview buttons for polls, staff picks and Madness    | Open PHP pages                                        | A preview mode that can show drafts                                    |
| `/images` and `/imgs`, used in older stories and custom pages | Redirect to `www`                                     | Copy them to Cloudinary or this site before PHP is retired             |
| Error reporting                                               | Errors only reach Netlify's function log              | A service that alerts someone                                          |
| Search listings                                               | `/sitemap.xml` and canonical addresses are ready      | Submit the sitemap in Search Console after `www` moves                 |

Not tested: Netlify building the site, Netlify's cache, and playing On Demand audio from OpenDrive.

## Before `www` moves to Netlify

Unported pages will be proxied to PHP, so PHP needs these first:

- A configured public host in place of `$_SERVER['HTTP_HOST']`, and `UseCanonicalName On` in Apache.
- The client IP from `X-Nf-Client-Connection-Ip`, trusted only after verifying Netlify's signed proxy header (`x-nf-sign`).

## Out of scope for now

- **In-page audio player.** "Listen Live" stays a link to Live365's player. If that changes, Astro can keep a player going across navigation with `<ClientRouter />` and `transition:persist`.
