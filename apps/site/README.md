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
- **Queries must filter to published content.** Payload's Local API skips access control by default. ESLint rejects `payload` imports outside `src/content/`.
- **CSS comes from `src/style/`** at the repo root, shared with the PHP site.

## Environment

| Variable                                         | Purpose                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `DATABASE_URI`, `DATABASE_SSL`, `PAYLOAD_SECRET` | Payload's Local API. Use a read-only database role when deployed               |
| `CLOUDINARY_*`                                   | `payload.config.ts` needs all three in production. Only the cloud name is used |
| `PREVIEW_PASSWORD`                               | Password for the deployed preview. Without it, every request gets a 401        |
| `PUBLIC_SITE_LIVE`                               | `true` removes the password and the `noindex` header                           |
| `LEGACY_SITE_URL`                                | Where links to unported pages go. Defaults to `https://www.ynotradio.net`      |

`astro dev` skips the password.
