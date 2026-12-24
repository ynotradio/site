# Chapter 21: Public Site Plan (Astro + Local API)

[← Back to Index](./README.md)

**Status:** Decided, not started · **Decided:** December 2026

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

1. **Spike (throwaway branch).** Render `/concerts` in Astro through the Local API, deployed to a Netlify preview. Payload's example uses Payload 3.11, pnpm and Astro's Node adapter; this repo uses Payload 3.94, Yarn 1 and Netlify. If the config doesn't load or bundle cleanly, revisit this chapter before step 2.
2. **Nx and Yarn workspaces.** The admin stays at the root, so CI, Docker and Netlify paths don't change.
3. **`apps/site`.** Port `/concerts` and the header, sidebar and footer from `app/(site)`. Reuse its query functions, and compare the output with PHP as `e2e/next-site-concerts.spec.ts` does.
4. **Separate Netlify project.** Move `next.ynotradio.net` to it.
5. **Remove `app/(site)`** from the admin, and drop `next.ynotradio.net` from the admin project's `PAYLOAD_CSRF`.
6. **Move the admin to `apps/admin`.** This touches CI, the Dockerfiles, `bin/` and `netlify.toml`.

Then migrate pages in the order given in [Chapter 14](14-frontend-framework-evaluation.md#recommended-pattern-page-by-page-replacement-behind-a-proxy): read-only pages first, Auth0-backed voting last.

## Rules

- **Pages call shared query functions, never `payload.find()` directly.** The Local API skips access control by default, so those functions must filter to published content. Enforce this with a lint rule.
- **Only the admin project runs migrations.**
- **The site uses a read-only Neon role** and its own `PAYLOAD_SECRET`. Pages that write, such as voting, need a separate decision.
- **Both apps use the same Payload version.**
- **Schema changes are additive first.** Migrate, deploy the site, and drop old columns in a later release.
- **Preview access uses a shared password** until launch. Payload's login cookie doesn't work across hosts.
- **JavaScript stays within the [Chapter 14 guidelines](14-frontend-framework-evaluation.md#javascript-guidelines-for-the-redesign).**

## Before `www` moves to Netlify

Unported pages will be proxied to PHP, so PHP needs these first:

- A configured public host in place of `$_SERVER['HTTP_HOST']`, and `UseCanonicalName On` in Apache.
- The client IP from `X-Nf-Client-Connection-Ip`, trusted only after verifying Netlify's signed proxy header (`x-nf-sign`).

## Open questions

- Does the site need an in-page audio player that keeps playing across navigation? Astro can do it with `<ClientRouter />` and `transition:persist`. The default is to keep "Listen Live" as a link.
