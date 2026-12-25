# Chapter 21: Public Site Plan (Astro + Local API)

[← Back to Index](./README.md)

**Status:** Step 4 is next · **Decided:** December 2026

## Decision

The public site will be its own **Astro** app in this repo. It reads content through Payload's **Local API**, server-side. The repo becomes an **Nx** monorepo so the site and the admin can have separate dependencies, frontend technology and deploys.

This follows Payload's [official Astro example](https://github.com/payloadcms/payload/tree/main/examples/astro): a workspace where the Astro app imports the Payload app's config and calls `getPayload()`.

It replaces two earlier directions:

- **Public pages inside the Payload app** (`app/(site)`, #973). Removed once `apps/site` had the same page.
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
3. **`apps/site`: done.** It has every page visitors read. See [Pages](#pages) for what still runs on PHP. [`apps/site/README.md`](../../apps/site/README.md) covers how to add a page and compare it with PHP.
4. **Separate Netlify project.** `apps/site/netlify.toml` is ready. Create the project and move `next.ynotradio.net` to it.
5. **Remove `app/(site)` from the admin: done.** Once `next.ynotradio.net` has moved, drop it from the admin project's `PAYLOAD_CSRF`.
6. **Move the admin to `apps/admin`.** This touches CI, the Dockerfiles, `bin/` and `netlify.toml`.

## Pages

Every page visitors read is ported. The site answers old `.php` addresses with redirects.

The PHP site still handles these, so they need replacing before it is retired:

- **Voting** for the Top 11, Modern Rock Madness and the year-end poll. "Log in to vote" links to PHP's Auth0 login and its ballots.
- **Contact form email.** The form posts to `contact.php`.
- **`madness_view.php` and `madness_sandbox.php`.** The sandbox opens from Payload's Preview button.
- **Images** under `/images` and `/imgs`.

## Spike results

What `apps/site` needs:

- **Yarn workspaces, with a `version` in `apps/site/package.json`.** Without them the build passes, but the Netlify function is missing `payload` and returns 500. Test the built function outside the repo to catch this.
- **JSX enabled in the Vite config.** `payload/src/features/embed/index.ts` re-exports a React component, so the Payload config pulls it in. Importing the server file directly would remove the need.
- **Cloudinary variables on the site project.** `payload.config.ts` throws in production without them. Only the cloud name is used, so the key and secret can be placeholders.
- **Its own ESLint setup.** The root config only covers files in the root `tsconfig.json`.

The one mismatched row has `<br>` in `ticketInfo`. PHP renders it as a line break, and the query functions from #973 print it as text. `apps/site` renders it as PHP does.

Not tested: building on Netlify (the spike was built locally and uploaded).

## Rules

- **Pages call shared query functions, never `payload.find()` directly.** The Local API skips access control by default, so those functions use `payloadClient()`, which leaves out drafts. ESLint enforces this in `apps/site`.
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

## Moving `www` to Netlify

PHP keeps running at its own address, `php.ynotradio.net`, for voting, the contact form and old images. PHP sends voters back to whatever host they logged in on, so it needs no code changes and no proxy.

Everything up to step 4 can be done and tested while `www` is still PHP.

1. **DNS:** point `php.ynotradio.net` at the PHP server.
2. **PHP server:**
   - Accept the new name. Today the server adds `www.` to any other name, so `php.ynotradio.net` redirects to `www.php.ynotradio.net`.
   - Get a certificate that covers it. The current one covers only `www.ynotradio.net` and `ynotradio.net`.
   - Send `X-Robots-Tag: noindex` for this name, so search engines don't list each page twice.
3. **Auth0:** add `/top11`, `/madness` and `/yearendpoll` on the new host to the allowed callback URLs. Add the same three and `/` to the allowed logout URLs.
4. **Netlify:** set `LEGACY_SITE_URL=https://php.ynotradio.net` on `ynotradio-site`, and on `ynotradio-admin` for its preview links. Redeploy both. Then use `next.ynotradio.net` to log in to vote, send a contact message, and open an old `/images` address.
5. **Launch:** add `www.ynotradio.net` to the `ynotradio-site` project, set `PUBLIC_SITE_LIVE=true`, and redeploy. This also opens `next.ynotradio.net` to everyone.
6. **DNS:** change the `www` CNAME from `ynotradio.net` to `ynotradio-site.netlify.app`. Lower its TTL the day before. Netlify may only issue the certificate after this change, so pick a quiet hour. Leave `ynotradio.net` on the PHP server, which redirects it to `www`.
7. **Check** voting, the contact form, an old image and `/sitemap.xml` on `www`.
8. **PHP server's certificate:** once the move is final, reissue it without `www`. Its renewal would probably fail with `www` still listed. The current one expires on February 17, 2027.

**To undo:** change the `www` CNAME back to `ynotradio.net`. This works until step 8.

## Out of scope for now

- **In-page audio player.** "Listen Live" stays a link to Live365's player. If that changes, Astro can keep a player going across navigation with `<ClientRouter />` and `transition:persist`.
