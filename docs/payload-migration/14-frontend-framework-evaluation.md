# 14. Frontend Framework Evaluation

**Purpose:** Evaluate frameworks for the public-facing site redesign (Phase 2).  
**Date:** February 2026, revised December 2026  
**Status:** 🔲 Evaluation — no decision made yet

---

## December 2026 Update

Ten months on, most of the options have shipped a major release, changed owners, or stalled. Versions below are the npm `latest` dist-tags as of 2026-12-03, with prereleases noted.

| Option    | Feb 2026 assumption                 | Now (Dec 2026)                                                                                                                                                                                                          | Effect on this evaluation                                              |
| --------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Next.js   | Next 15                             | `next@16.5.0`. This repo's Payload admin is already on 16.4.                                                                                                                                                            | None. Still the heaviest option.                                       |
| Astro     | Independent company, Astro 5        | Cloudflare acquired the Astro company (Jan 2026). `astro@7.4.14`. MIT licence kept; `@astrojs/netlify@8.2.14` is still an official adapter.                                                                             | Adds an ownership risk to watch; Netlify support isn't affected today. |
| 11ty      | Eleventy 3                          | Renamed **Build Awesome** under Font Awesome (Mar 2026). Stable is still `@11ty/eleventy@3.1.8`; v4 is `4.0.0-alpha.12` (also published as `@awesome.me/buildawesome`).                                                 | None yet. Build on 3.x; v4 is a later upgrade.                         |
| HTMX      | htmx 2                              | htmx 4.0 shipped Aug 2026 (`4.0.2` on the `next` tag). npm `latest` stays on `2.0.11` until early 2027. v4 moves to `fetch()` and explicit attribute inheritance, renames events, and swaps error responses by default. | Start on htmx 2 or go straight to 4; the examples below work on both.  |
| Enhance   | Active, Begin-backed                | Begin was acquired by Sanity (2024). `@enhance/ssr` hasn't been published since July 2024.                                                                                                                              | Evergreen score lowered: a stalled project is a maintenance risk.      |
| Lit       | Lit 3, SSR experimental             | `lit@3.3.3`; `@lit-labs/ssr@4.1.0` is still under Lit Labs.                                                                                                                                                             | None.                                                                  |
| Stencil   | Stencil 4                           | `@stencil/core@4.45.6`; v5 is at `5.0.0-rc.18` (Rolldown bundler, Node 22+, signals, server rendering).                                                                                                                 | None until v5 is stable. Its SSR may close the "less mature SSG" gap.  |
| Qwik      | Qwik 1                              | `@builder.io/qwik@1.20.4`; v2 is `2.0.0-rc.5`, renamed to `@qwik.dev/core` / `@qwik.dev/router`.                                                                                                                        | None. The examples below use v1 import paths.                          |
| Remix     | Remix 2 on React; Remix 3 early     | `remix@3.3.0` is stable (Oct 2026). Its own component package (`@remix-run/component`), no React dependency. The React path is now React Router (`react-router@8.5.3`).                                                 | See [H. Remix](#h-remix). Not rescored without a prototype.            |
| Marko     | Marko 5/6, no Netlify adapter       | `marko@6.5.4` is `latest`. Marko Run has an official Netlify adapter (`@marko/run-adapter-netlify@3.1.0`).                                                                                                              | Netlify score raised 3 → 4.                                            |
| Elena     | `1.0.0-rc.x`                        | `@elenajs/core@1.0.1` is stable (repo moved to `arielsalminen/elena`). `@elenajs/ssr` is still `1.0.0-alpha.11`.                                                                                                        | Stability concern removed for the core; SSR is still experimental.     |
| Storybook | Storybook 9/10, no `.astro` support | This repo uses Storybook 10; `storybook@11.0.1` is out. The community `@storybook-astro/framework@1.19.1` renders `.astro` components via the Container API (not an official Storybook renderer).                       | Astro's Storybook rating raised 3 → 4 stars.                           |

**Net result:** on the original priorities the top three are unchanged (11ty + HTMX, Astro, Lit as the component layer). Enhance drops from 4th to 5th, and Marko moves past Qwik.

**Added in December 2026:** two options the first version missed, [K. Next.js inside the Payload app](#k-nextjs-inside-the-payload-app) and [L. SvelteKit](#l-sveltekit), plus [site-specific criteria](#site-specific-criteria-added-december-2026) (persistent player, editor preview, live data). With those, Astro, 11ty + HTMX, SvelteKit and Next.js in Payload finish within two points of each other. **Whether the redesign wants an in-page audio player is now the deciding question.** A new [In-Place Migration](#in-place-migration-iterating-while-php-stays-live) section reviews how Modern Rock Madness was migrated and proposes moving the rest of the site one page at a time behind a proxy to PHP. See [Next Steps](#next-steps).

---

## Context

The CMS migration to Payload + PostgreSQL is complete. The legacy PHP site is still the production frontend. Since November 2026 it reads only Payload's Postgres (MySQL and `/cp` are gone). The next phase is a modern, responsive redesign of the public-facing site.

**What we have today:**

- Payload CMS admin running on Next.js 16, deployed to Netlify
- PostgreSQL (Neon) as the single source of truth
- Payload REST + GraphQL APIs available for content delivery
- Cloudinary CDN for media

**What the public site actually does:**

- Displays mostly read-only content (shows, concerts, DJs, stories, music)
- A few interactive features (Modern Rock Madness voting, Year End Poll, Top 11)
- Schedule display, now-playing info
- ~15 distinct page types, low traffic

**Priorities for the new frontend:**

1. **Minimal dependencies** — fewer things to break, less maintenance
2. **Netlify-compatible** — already paying for it
3. **Fast** — both build and runtime
4. **Agent-friendly** — component-driven, clear file conventions, easy to reason about
5. **Evergreen** — built on web standards, not framework churn
6. **Creative CSS** — room for an expressive, custom design

---

## Options Evaluated

| #   | Stack                                                              | Philosophy                                                            |
| --- | ------------------------------------------------------------------ | --------------------------------------------------------------------- |
| A   | [Next.js 16](#a-nextjs-16)                                         | Full-featured React framework (already in use for Payload)            |
| B   | [Astro](#b-astro)                                                  | Content-first, zero-JS-by-default, island architecture                |
| C   | [11ty + HTMX](#c-11ty--htmx)                                       | Static HTML generator + hypermedia for interactivity                  |
| D   | [Enhance](#d-enhance)                                              | SSR web components with progressive enhancement                       |
| E   | [Lit](#e-lit)                                                      | Google's lightweight web components library                           |
| F   | [Stencil](#f-stencil)                                              | Web component compiler with SSG and TypeScript                        |
| G   | [Qwik](#g-qwik)                                                    | Resumable framework — near-zero JS until interaction                  |
| H   | [Remix](#h-remix)                                                  | Full-stack React framework built on web standards                     |
| I   | [Marko](#i-marko)                                                  | HTML-extended template language with fine-grained partial hydration   |
| J   | [Elena](#j-elena)                                                  | Tiny progressive web components library (~2.6kB)                      |
| K   | [Next.js inside the Payload app](#k-nextjs-inside-the-payload-app) | Public pages in the existing Payload/Next.js app, using the Local API |
| L   | [SvelteKit](#l-sveltekit)                                          | Compiler-based framework; small runtime, client-side navigation       |

---

## A. Next.js 16

**What it is:** React meta-framework with SSR, SSG, API routes, and the App Router. Turbopack is the default bundler as of v16.

**Why consider it:** Already deployed for Payload admin. Shared tooling, shared Netlify config, one `node_modules`.

**Netlify:** First-class support via `@netlify/plugin-nextjs`.

**Dependency footprint:** ~250+ transitive deps. React 19, ReactDOM, Next.js core, Webpack/Turbopack.

**CSS approach:** CSS Modules (built-in), or Tailwind, or vanilla CSS with PostCSS. Supports CSS nesting and custom properties natively in modern browsers.

### MRM Example

```
app/
  madness/
    page.tsx              ← Server Component, fetches from Payload API
    components/
      Bracket.tsx         ← Client-rendered bracket visualization
      Bracket.module.css
      MatchCard.tsx       ← Displays two bands + vote button
      MatchCard.module.css
      VoteButton.tsx      ← "use client" — handles form POST
```

```tsx
// app/madness/page.tsx
export default async function MadnessPage() {
  const tournament = await fetch(`${PAYLOAD_URL}/api/mrm-tournaments?where[year][equals]=2026`);
  const { docs } = await tournament.json();
  const currentMatch = docs[0]?.currentMatch;

  return (
    <main>
      <h1>Modern Rock Madness 2026</h1>
      <MatchCard match={currentMatch} />
      <Bracket rounds={docs[0]?.rounds} />
    </main>
  );
}
```

```tsx
// app/madness/components/VoteButton.tsx
'use client';
export function VoteButton({ matchId, bandId }: Props) {
  async function vote() {
    await fetch('/api/mrm-vote', { method: 'POST', body: JSON.stringify({ matchId, bandId }) });
  }
  return <button onClick={vote}>Vote</button>;
}
```

```tsx
// __tests__/MatchCard.test.tsx
test('renders both bands', () => {
  render(<MatchCard match={mockMatch} />);
  expect(screen.getByText('Band A')).toBeInTheDocument();
  expect(screen.getByText('Band B')).toBeInTheDocument();
});
```

**Tradeoffs:**

- ✅ Shared deployment with Payload, familiar tooling, huge ecosystem
- ✅ Strong agent support — Copilot/Claude know React extremely well
- ❌ Heavy runtime (~90kB+ min React+ReactDOM), overkill for read-only pages
- ❌ React upgrade treadmill, framework complexity (App Router, RSC, Suspense boundaries)
- ❌ Most vendor lock-in of any option here

---

## B. Astro

**What it is:** Content-first static site builder. Ships zero JavaScript by default. Interactive "islands" opt-in only where needed. Can use any UI library (React, Svelte, Lit, vanilla) or none at all.

**Why consider it:** Best balance of modern DX and minimal output. `.astro` components are just HTML templates with fenced JS for data fetching. Perfect for a mostly-read-only site that needs a few interactive widgets.

**Netlify:** Official adapter (`@astrojs/netlify`). SSR, SSG, and hybrid modes all supported.

**Dependency footprint:** ~80 transitive deps for a basic project. No UI framework required.

**CSS approach:** Scoped `<style>` blocks in `.astro` files (like Svelte). Supports vanilla CSS, CSS nesting, custom properties, `@layer`. Can also use Tailwind or Open Props if desired. Each component's styles are automatically scoped — no naming collisions.

### MRM Example

```
src/
  pages/
    madness.astro               ← Static page, fetches at build or request time
  components/
    Bracket.astro               ← Pure HTML/CSS component, no JS shipped
    MatchCard.astro             ← Displays two bands
    VoteForm.astro              ← <form> that works without JS
    VoteIsland.tsx              ← Optional: client-side enhanced voting (island)
  layouts/
    Base.astro                  ← Shared shell (nav, footer, <head>)
  styles/
    tokens.css                  ← Design tokens via custom properties
```

```astro
---
// src/pages/madness.astro
import Base from '../layouts/Base.astro';
import Bracket from '../components/Bracket.astro';
import MatchCard from '../components/MatchCard.astro';

const res = await fetch(`${import.meta.env.PAYLOAD_URL}/api/mrm-tournaments?where[year][equals]=2026`);
const { docs } = await res.json();
const tournament = docs[0];
---
<Base title="Modern Rock Madness 2026">
  <h1>Modern Rock Madness 2026</h1>
  <MatchCard match={tournament.currentMatch} />
  <Bracket rounds={tournament.rounds} />
</Base>
```

```astro
---
// src/components/MatchCard.astro
const { match } = Astro.props;
---
<article class="match-card">
  <div class="band">{match.bandA.name}</div>
  <span class="vs">vs</span>
  <div class="band">{match.bandB.name}</div>
  <form method="POST" action="/api/mrm-vote">
    <input type="hidden" name="matchId" value={match.id} />
    <button name="bandId" value={match.bandA.id}>Vote {match.bandA.name}</button>
    <button name="bandId" value={match.bandB.id}>Vote {match.bandB.name}</button>
  </form>
</article>

<style>
  .match-card {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 1rem;
    padding: 2rem;
    border: 2px solid var(--color-accent);
    border-radius: var(--radius-lg);

    .vs {
      font-weight: 700;
      align-self: center;
    }
  }
</style>
```

```ts
// src/components/__tests__/MatchCard.test.ts
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import MatchCard from '../MatchCard.astro';

test('renders both band names', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(MatchCard, {
    props: {
      match: { bandA: { name: 'Radiohead', id: '1' }, bandB: { name: 'Muse', id: '2' }, id: '99' },
    },
  });
  expect(html).toContain('Radiohead');
  expect(html).toContain('Muse');
});
```

**Tradeoffs:**

- ✅ Zero JS shipped for read-only pages — fastest possible output
- ✅ Scoped CSS built-in, great for creative design without naming collisions
- ✅ Islands for interactivity — can use Lit, vanilla JS, or even React for one widget
- ✅ Strong agent support — `.astro` files are essentially HTML with a script preamble
- ✅ Growing ecosystem, active development, good docs
- ⚠️ Astro-specific template syntax (`.astro` files) — not a web standard, but very close to HTML
- ⚠️ Owned by Cloudflare since January 2026. It stays MIT-licensed and the Netlify adapter is still official, but roadmap priorities may favour Cloudflare. Watch `@astrojs/netlify` release cadence.
- ❌ Still a build-tool framework — you depend on the Astro project continuing

---

## C. 11ty + HTMX

**What it is:** Eleventy is a zero-config static site generator. It takes templates (Nunjucks, Liquid, Markdown, JS) and produces plain HTML. HTMX adds interactivity via HTML attributes — no JavaScript authoring required for dynamic behavior like voting or live updates.

**Why consider it:** The most radically simple option. Templates are just HTML with data. HTMX extends HTML itself rather than replacing it. If the web platform is the framework, this is the closest you get.

**Status (Dec 2026):** Eleventy is now part of Font Awesome and was renamed **Build Awesome** in March 2026. The open-source core stays free; "Build Awesome Pro" is a separate commercial product. Stable is `@11ty/eleventy@3.1.8`; v4 (`@awesome.me/buildawesome`) is in alpha. htmx 4.0 shipped in August 2026, but npm `latest` stays on htmx 2 until early 2027. Either works for the patterns below; htmx 4's `<hx-partial>` (one response updating several targets) would suit live MRM vote counts.

**Netlify:** 11ty was created by Zach Leatherman (then at Netlify). First-class support for static deploys. HTMX endpoints served via Netlify Functions.

**Dependency footprint:** ~30 transitive deps for 11ty. HTMX is a single 14kB file (no npm install required — use a CDN or vendor it).

**CSS approach:** Vanilla CSS, linked or inlined. No build step needed — modern CSS (nesting, `:has()`, container queries, `@layer`) works directly. Use a `tokens.css` file for design variables. Optionally add Lightning CSS for minification.

### MRM Example

```
src/
  _includes/
    base.njk                    ← Shared HTML shell
    components/
      match-card.njk            ← Nunjucks partial
      bracket.njk
  madness.njk                   ← Page template
  css/
    tokens.css                  ← Design tokens
    madness.css                 ← Page-specific styles
  _data/
    tournament.js               ← Data file — fetches from Payload at build time
functions/
  mrm-vote.js                  ← Netlify Function for vote POST
```

```njk
{# src/madness.njk #}
---
layout: base.njk
title: Modern Rock Madness 2026
---
<h1>Modern Rock Madness {{ tournament.year }}</h1>

{% include "components/match-card.njk" %}
{% include "components/bracket.njk" %}
```

```njk
{# src/_includes/components/match-card.njk #}
<article class="match-card">
  <div class="band">{{ tournament.currentMatch.bandA.name }}</div>
  <span class="vs">vs</span>
  <div class="band">{{ tournament.currentMatch.bandB.name }}</div>

  {# HTMX-powered voting — no JS to write #}
  <form hx-post="/api/mrm-vote" hx-target="#vote-result" hx-swap="innerHTML">
    <input type="hidden" name="matchId" value="{{ tournament.currentMatch.id }}">
    <button name="bandId" value="{{ tournament.currentMatch.bandA.id }}">
      Vote {{ tournament.currentMatch.bandA.name }}
    </button>
    <button name="bandId" value="{{ tournament.currentMatch.bandB.id }}">
      Vote {{ tournament.currentMatch.bandB.name }}
    </button>
  </form>
  <div id="vote-result"></div>
</article>
```

```js
// src/_data/tournament.js
module.exports = async function () {
  const res = await fetch(
    `${process.env.PAYLOAD_URL}/api/mrm-tournaments?where[year][equals]=2026`,
  );
  const { docs } = await res.json();
  return docs[0];
};
```

```js
// functions/mrm-vote.js  (Netlify Function)
exports.handler = async (event) => {
  const { matchId, bandId } = JSON.parse(event.body);
  await fetch(`${process.env.PAYLOAD_URL}/api/mrm-votes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ match: matchId, band: bandId }),
  });
  return { statusCode: 200, body: '<p class="success">Vote recorded!</p>' };
};
```

```js
// test/match-card.test.js
import { renderNjk } from './helpers.js';

test('renders both band names', () => {
  const html = renderNjk('components/match-card.njk', {
    tournament: {
      currentMatch: {
        bandA: { name: 'Radiohead', id: '1' },
        bandB: { name: 'Muse', id: '2' },
        id: '99',
      },
    },
  });
  expect(html).toContain('Radiohead');
  expect(html).toContain('Muse');
});
```

**Tradeoffs:**

- ✅ Fewest dependencies of any option — nearly zero lock-in
- ✅ HTMX voting is just HTML attributes — progressive enhancement by nature
- ✅ Netlify Functions handle the few server-side needs (voting, live data)
- ✅ Plain CSS, no build pipeline — truly evergreen
- ✅ Templates are dead simple for agents to read and generate
- ✅ HTMX is backend-agnostic — works with any server that returns HTML fragments (Node, Java/Quarkus, PHP, Go, Python). If the backend ever changes, the frontend stays the same. See [HTMX + Quarkus](https://htmx.org/server-examples/) for a Java example of this pattern.
- ⚠️ No component scoping — CSS discipline needed (use `@layer`, BEM, or namespace classes)
- ⚠️ Nunjucks templates aren't "components" in the React sense — less composable
- ❌ Less ecosystem for complex UI patterns (bracket visualization would be hand-rolled)
- ❌ HTMX returns HTML fragments — need to think in terms of server-rendered partials

---

## D. Enhance

**What it is:** An HTML-first framework built on web components. Components are authored as pure functions that return HTML strings. They render on the server via SSR and progressively upgrade to Custom Elements in the browser. Built by the Begin/Architect team.

**Why consider it:** The most web-standards-aligned option. Components are actual Custom Elements. No virtual DOM, no framework runtime. What you write is what the browser runs. If the goal is "use the platform," Enhance is the purest expression of that.

**Netlify:** Deployable via Netlify Functions for SSR, or as a static export. The Enhance team primarily targets Begin/AWS, but the output is standard Node.js and works on any serverless platform.

**Dependency footprint:** ~40 transitive deps. No UI framework. The "runtime" is the browser's built-in Custom Elements API.

**CSS approach:** Enhance provides a utility-class system inspired by Tailwind but generated from a JSON config (no PostCSS, no build step). Alternatively, use `<style>` inside component definitions for scoped styles. Supports vanilla CSS, custom properties, and all modern features.

### MRM Example

```
app/
  pages/
    madness.html                ← Page route (convention-based routing)
  elements/
    mrm-bracket.mjs             ← Custom Element definition (SSR + client)
    mrm-match-card.mjs          ← Renders match with vote form
  api/
    mrm-vote.mjs                ← API route for vote POST
  public/
    css/
      tokens.css
```

```js
// app/elements/mrm-match-card.mjs
export default function MrmMatchCard({ html, state }) {
  const { attrs } = state;
  const match = JSON.parse(attrs['match-data'] || '{}');

  return html`
    <article class="match-card">
      <div class="band">${match.bandA?.name}</div>
      <span class="vs">vs</span>
      <div class="band">${match.bandB?.name}</div>

      <form method="POST" action="/api/mrm-vote">
        <input type="hidden" name="matchId" value="${match.id}" />
        <button name="bandId" value="${match.bandA?.id}">Vote ${match.bandA?.name}</button>
        <button name="bandId" value="${match.bandB?.id}">Vote ${match.bandB?.name}</button>
      </form>
    </article>

    <style>
      :host {
        display: block;
      }
      .match-card {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 1rem;
        padding: 2rem;
        border: 2px solid var(--color-accent);
        border-radius: var(--radius-lg);
      }
    </style>
  `;
}
```

```html
<!-- app/pages/madness.html -->
<h1>Modern Rock Madness 2026</h1>
<mrm-match-card match-data="${tournament.currentMatch | json}"></mrm-match-card>
<mrm-bracket rounds="${tournament.rounds | json}"></mrm-bracket>
```

```js
// test/elements/mrm-match-card.test.mjs
import enhance from '@enhance/ssr';
import MrmMatchCard from '../../app/elements/mrm-match-card.mjs';

test('renders both band names', async () => {
  const html = enhance({ elements: { 'mrm-match-card': MrmMatchCard } });
  const result = await html`<mrm-match-card
    match-data="${JSON.stringify(mockMatch)}"
  ></mrm-match-card>`;
  expect(result).toContain('Radiohead');
  expect(result).toContain('Muse');
});
```

**Tradeoffs:**

- ✅ True web components — components work in any context, no framework needed at runtime
- ✅ SSR by default — fast first paint, progressive enhancement for interactivity
- ✅ Scoped styles via `:host` and Shadow DOM — clean CSS isolation
- ✅ The output IS the platform — maximally evergreen
- ⚠️ Smaller community and ecosystem compared to Astro or Next.js
- ⚠️ Passing complex data via HTML attributes (JSON strings) is awkward
- ⚠️ Agent familiarity is lower — less training data for Copilot/Claude vs React or Astro
- ❌ Begin/Architect deployment is the primary target; Netlify works but isn't the happy path
- ❌ **Stalled (Dec 2026).** Begin was acquired by Sanity in 2024 and Enhance became a community project. `@enhance/ssr` hasn't been published since July 2024. Output is plain HTML and Custom Elements, so existing code would keep working, but expect no fixes or new adapters.

---

## E. Lit

**What it is:** Google's lightweight library (~5kB) for building web components using standard Custom Elements and Shadow DOM. Components are reactive classes with a declarative template system using tagged template literals. Lit is not a full framework — it's a thin layer over the web components API.

**Why consider it:** Lit components are real web components. They work in any HTML context — drop them into an Astro page, an 11ty template, a plain HTML file, or even the existing PHP site. This makes Lit a strong **complementary** choice: use it for interactive widgets (bracket viewer, vote form) inside any of the other frameworks evaluated here.

**Netlify:** Lit itself doesn't care about hosting — it's a client-side library. For SSG/SSR, pair it with Astro (which has a first-class `@astrojs/lit` integration) or 11ty (via `@lit-labs/ssr`). Deploys to Netlify however the host framework deploys.

**Dependency footprint:** ~15 transitive deps for `lit` itself. As a standalone site framework, you'd pair it with a static site generator, so total deps depend on the host.

**CSS approach:** Shadow DOM scoping by default — styles inside a Lit component cannot leak out or be affected by external CSS. Use `css` tagged templates for component styles, vanilla CSS custom properties for theming across components (custom properties pierce Shadow DOM).

### MRM Example

```
src/
  components/
    mrm-match-card.ts          ← Lit component (Custom Element)
    mrm-bracket.ts
  pages/                        ← (Host framework provides routing)
```

```ts
// src/components/mrm-match-card.ts
import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('mrm-match-card')
export class MrmMatchCard extends LitElement {
  @property({ type: Object }) match = { bandA: {}, bandB: {}, id: '' };

  static styles = css`
    .match-card {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 1rem;
      padding: 2rem;
      border: 2px solid var(--color-accent);
      border-radius: var(--radius-lg);
    }
  `;

  async vote(bandId: string) {
    await fetch('/api/mrm-vote', {
      method: 'POST',
      body: JSON.stringify({ matchId: this.match.id, bandId }),
    });
  }

  render() {
    return html`
      <article class="match-card">
        <div class="band">${this.match.bandA.name}</div>
        <span class="vs">vs</span>
        <div class="band">${this.match.bandB.name}</div>
        <button @click=${() => this.vote(this.match.bandA.id)}>
          Vote ${this.match.bandA.name}
        </button>
        <button @click=${() => this.vote(this.match.bandB.id)}>
          Vote ${this.match.bandB.name}
        </button>
      </article>
    `;
  }
}
```

```ts
// test/mrm-match-card.test.ts
import { fixture, html, expect } from '@open-wc/testing';
import '../src/components/mrm-match-card.js';

test('renders both band names', async () => {
  const el = await fixture(html`
    <mrm-match-card
      .match=${{
        bandA: { name: 'Radiohead', id: '1' },
        bandB: { name: 'Muse', id: '2' },
        id: '99',
      }}
    >
    </mrm-match-card>
  `);
  expect(el.shadowRoot.textContent).to.contain('Radiohead');
  expect(el.shadowRoot.textContent).to.contain('Muse');
});
```

**Tradeoffs:**

- ✅ True web components — portable across any framework or plain HTML
- ✅ Tiny runtime (~5kB), Shadow DOM scoping, reactive properties
- ✅ Can be adopted incrementally — add Lit widgets to any of the other options
- ✅ Backed by Google, mature ecosystem, strong TypeScript support
- ✅ `@open-wc/testing` provides solid testing patterns
- ⚠️ Not a full site framework — needs a host (Astro, 11ty, or manual HTML) for routing and data fetching
- ⚠️ Shadow DOM can make global theming trickier (custom properties help, but it's an extra consideration)
- ❌ SSR support (`@lit-labs/ssr`, now 4.1) is still a Lit Labs package — works best as a client-side enhancement

---

## F. Stencil

**What it is:** A web component compiler (from the Ionic team) that generates standards-compliant Custom Elements from TypeScript + JSX. Includes a built-in SSG mode (`stencil build --prerender`) that prerenders every route to static HTML. Think of it as "TypeScript components in, web-standard HTML/JS out."

**Why consider it:** Stencil occupies a unique spot — it's a compiler, not a runtime. The output is vanilla Custom Elements that work anywhere. Unlike Lit (a library you ship), Stencil compiles away at build time, producing optimized, lazy-loaded components with no framework runtime in the browser. Its built-in SSG means it can serve as a complete site framework, not just a component library.

**Netlify:** Static output deploys to any CDN. Stencil's `www/` build directory is standard static files. No special adapter needed.

**Dependency footprint:** ~60 transitive deps for `@stencil/core`. The compiled output has zero runtime dependencies.

**CSS approach:** Scoped CSS via Shadow DOM or scoped-CSS mode (no Shadow DOM but styles are scoped via generated class names). Supports CSS custom properties for theming. Each component has a co-located `css` or `scss` file.

### MRM Example

```
src/
  components/
    mrm-match-card/
      mrm-match-card.tsx        ← Component (TypeScript + JSX)
      mrm-match-card.css        ← Scoped styles
    mrm-bracket/
      mrm-bracket.tsx
      mrm-bracket.css
  pages/
    madness.tsx                  ← SSG page route
stencil.config.ts               ← Build config with prerender settings
```

```tsx
// src/components/mrm-match-card/mrm-match-card.tsx
import { Component, Prop, h } from '@stencil/core';

@Component({
  tag: 'mrm-match-card',
  styleUrl: 'mrm-match-card.css',
  shadow: true,
})
export class MrmMatchCard {
  @Prop() match: { bandA: any; bandB: any; id: string };

  async vote(bandId: string) {
    await fetch('/api/mrm-vote', {
      method: 'POST',
      body: JSON.stringify({ matchId: this.match.id, bandId }),
    });
  }

  render() {
    return (
      <article class="match-card">
        <div class="band">{this.match.bandA.name}</div>
        <span class="vs">vs</span>
        <div class="band">{this.match.bandB.name}</div>
        <button onClick={() => this.vote(this.match.bandA.id)}>Vote {this.match.bandA.name}</button>
        <button onClick={() => this.vote(this.match.bandB.id)}>Vote {this.match.bandB.name}</button>
      </article>
    );
  }
}
```

```ts
// src/components/mrm-match-card/mrm-match-card.spec.ts
import { newSpecPage } from '@stencil/core/testing';
import { MrmMatchCard } from './mrm-match-card';

test('renders both band names', async () => {
  const page = await newSpecPage({
    components: [MrmMatchCard],
    html: `<mrm-match-card></mrm-match-card>`,
  });
  page.rootInstance.match = {
    bandA: { name: 'Radiohead', id: '1' },
    bandB: { name: 'Muse', id: '2' },
    id: '99',
  };
  await page.waitForChanges();
  expect(page.root.shadowRoot.textContent).toContain('Radiohead');
  expect(page.root.shadowRoot.textContent).toContain('Muse');
});
```

**Tradeoffs:**

- ✅ Compiler output is zero-runtime web components — maximally portable
- ✅ Built-in SSG with automatic prerendering — no separate framework needed
- ✅ TypeScript + JSX syntax is familiar to React developers and agents
- ✅ Lazy-loading and bundle optimization built into the compiler
- ✅ Battle-tested (powers the Ionic Framework's component library)
- ⚠️ JSX-in-a-compiler is its own paradigm — not React, not quite standard web components
- ⚠️ Smaller community than Lit for web component development
- ❌ SSG routing and data fetching are less mature than Astro or 11ty — better suited as a component system than a full content site framework
- ❌ The Ionic team's focus is on Stencil-as-compiler-for-design-systems, not Stencil-as-site-framework
- ℹ️ Stencil 5 (release candidate, Dec 2026) swaps Rollup for Rolldown, requires Node 22+, and adds signals and server rendering. Worth re-checking the SSG/routing con once v5 is stable.

---

## G. Qwik

**What it is:** A "resumable" framework from the creator of Angular. Instead of hydrating the entire page on load (like React/Next.js), Qwik serializes the application state into HTML and only loads JavaScript when the user interacts with something. The result: near-zero JavaScript on initial load, even for interactive pages.

**Why consider it:** Qwik's ~1kB loader is the smallest initial JS payload of any framework that supports full interactivity. For a content site where most pages are read-only but a few need voting or forms, Qwik loads as fast as a static HTML site but progressively loads interaction handlers on demand — no islands pattern needed, no explicit opt-in.

**Status (Dec 2026):** Qwik 2 is at release candidate (`@qwik.dev/core@2.0.0-rc.5`). It renames packages (`@builder.io/qwik` → `@qwik.dev/core`, `qwik-city` → `@qwik.dev/router`), moves resumable state from HTML comments into script blocks, and adds experimental out-of-order streaming. The examples below use the v1 package names; `qwik migrate-v2` rewrites them.

**Netlify:** Supported via `qwik-city` (Qwik's meta-framework) with Netlify Edge adapter. SSG, SSR, and hybrid modes available.

**Dependency footprint:** ~90 transitive deps for a Qwik City project. Moderate — more than 11ty, less than Next.js.

**CSS approach:** Scoped CSS via co-located `.css` files or inline `useStyles$()`. Supports vanilla CSS, Tailwind, or any CSS tool. Component styles are automatically scoped.

### MRM Example

```
src/
  routes/
    madness/
      index.tsx                  ← Page component (SSG or SSR)
  components/
    match-card/
      match-card.tsx             ← Qwik component
      match-card.css
```

```tsx
// src/routes/madness/index.tsx
import { component$ } from '@builder.io/qwik';
import { routeLoader$ } from '@builder.io/qwik-city';
import { MatchCard } from '../../components/match-card/match-card';

export const useTournament = routeLoader$(async () => {
  const res = await fetch(
    `${process.env.PAYLOAD_URL}/api/mrm-tournaments?where[year][equals]=2026`,
  );
  const { docs } = await res.json();
  return docs[0];
});

export default component$(() => {
  const tournament = useTournament();
  return (
    <main>
      <h1>Modern Rock Madness 2026</h1>
      <MatchCard match={tournament.value.currentMatch} />
    </main>
  );
});
```

```tsx
// src/components/match-card/match-card.tsx
import { component$, $ } from '@builder.io/qwik';

export const MatchCard = component$<{ match: any }>(({ match }) => {
  const vote = $((bandId: string) => {
    fetch('/api/mrm-vote', {
      method: 'POST',
      body: JSON.stringify({ matchId: match.id, bandId }),
    });
  });

  return (
    <article class="match-card">
      <div class="band">{match.bandA.name}</div>
      <span class="vs">vs</span>
      <div class="band">{match.bandB.name}</div>
      <button onClick$={() => vote(match.bandA.id)}>Vote {match.bandA.name}</button>
      <button onClick$={() => vote(match.bandB.id)}>Vote {match.bandB.name}</button>
    </article>
  );
});
```

```ts
// src/components/match-card/match-card.spec.ts
import { createDOM } from '@builder.io/qwik/testing';
import { MatchCard } from './match-card';

test('renders both band names', async () => {
  const { render, screen } = await createDOM();
  await render(
    <MatchCard match={{ bandA: { name: 'Radiohead', id: '1' }, bandB: { name: 'Muse', id: '2' }, id: '99' }} />
  );
  expect(screen.innerHTML).toContain('Radiohead');
  expect(screen.innerHTML).toContain('Muse');
});
```

**Tradeoffs:**

- ✅ ~1kB initial JS — fastest interactive framework; JS loads only on interaction
- ✅ No hydration cost — "resumability" means the page is interactive without replaying component logic
- ✅ JSX syntax familiar to React developers and agents
- ✅ SSG + SSR + hybrid modes, good Netlify support
- ⚠️ `$()` boundaries and serialization rules are a new mental model to learn
- ⚠️ Smaller ecosystem and community than React or Astro — still maturing
- ❌ More framework-specific conventions than Lit or Enhance — moderate vendor lock-in
- ❌ More complex than needed for a site that's mostly static HTML with occasional forms

---

## H. Remix

**What it is:** A full-stack React framework (from the creators of React Router) that emphasizes web standards — `<form>`, `Request`/`Response`, HTTP caching, and progressive enhancement. Remix 2 merged its core features into React Router 7 (now React Router 8). Remix 3 is a separate, non-React framework.

**Status (Dec 2026):** Remix 3 went stable at Remix Jam in October 2026 (`remix@3.3.0`). It's a set of small first-party packages (`@remix-run/fetch-router`, `@remix-run/component`, middleware, sessions, form parsing) built on `Request`/`Response`, with its own component model and no React dependency. There's no dedicated Netlify adapter yet; its fetch handler would run in a Netlify Function. This section and its scores still describe the React-based path (Remix 2 / React Router). Remix 3 is a real candidate now but needs a prototype before it can be scored fairly: its agent familiarity and Storybook support are close to zero.

**Why consider it:** Remix's philosophy — "use the platform" — aligns well with this project's goals. It uses standard `<form>` submissions for mutations (like HTMX), nested routes for efficient data loading, and HTTP caching headers for performance. It's the React framework that feels least like a React framework.

**Netlify:** Official support with both serverless and edge function adapters. Netlify provides starter templates and a Vite plugin for deployment.

**Dependency footprint:** ~200+ transitive deps. Still React-based (React 19, ReactDOM), so the dependency floor is similar to Next.js.

**CSS approach:** Framework-agnostic — supports vanilla CSS, CSS Modules, Tailwind, or any CSS tool. Route-level `links` export for co-located stylesheets. No built-in scoping beyond CSS Modules.

### MRM Example

```
app/
  routes/
    madness.tsx                  ← Route with loader + action
  components/
    MatchCard.tsx                ← Presentational component
    MatchCard.module.css
```

```tsx
// app/routes/madness.tsx
import { useLoaderData, Form } from '@remix-run/react';
import type { LoaderFunctionArgs, ActionFunctionArgs } from '@remix-run/node';

export async function loader({ request }: LoaderFunctionArgs) {
  const res = await fetch(
    `${process.env.PAYLOAD_URL}/api/mrm-tournaments?where[year][equals]=2026`,
  );
  const { docs } = await res.json();
  return { tournament: docs[0] };
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  await fetch(`${process.env.PAYLOAD_URL}/api/mrm-votes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ match: form.get('matchId'), band: form.get('bandId') }),
  });
  return { success: true };
}

export default function MadnessPage() {
  const { tournament } = useLoaderData<typeof loader>();
  const match = tournament.currentMatch;

  return (
    <main>
      <h1>Modern Rock Madness 2026</h1>
      <Form method="post">
        <input type="hidden" name="matchId" value={match.id} />
        <div>
          {match.bandA.name} vs {match.bandB.name}
        </div>
        <button name="bandId" value={match.bandA.id}>
          Vote {match.bandA.name}
        </button>
        <button name="bandId" value={match.bandB.id}>
          Vote {match.bandB.name}
        </button>
      </Form>
    </main>
  );
}
```

```tsx
// __tests__/madness.test.tsx
test('renders both bands from loader data', () => {
  render(<MadnessPage />, {
    hydrationData: { loaderData: { root: {}, 'routes/madness': mockLoaderData } },
  });
  expect(screen.getByText('Radiohead')).toBeInTheDocument();
  expect(screen.getByText('Muse')).toBeInTheDocument();
});
```

**Tradeoffs:**

- ✅ Web-standards mutations via `<Form>` — progressive enhancement like HTMX, but with React's component model
- ✅ Nested routes + loaders = efficient data fetching with HTTP caching
- ✅ Strong agent support — Copilot/Claude know React and Remix well
- ✅ Good Netlify support with official adapters
- ⚠️ **Remix 3 has fully decoupled from React.** It ships its own component package with an imperative `this.update()` model instead of `useState`/`useEffect`. APIs are built around web-standard `Request`/`Response` objects, runnable on any JS runtime (Node, Deno, Bun). There is no migration path from Remix 2 — the team recommends React Router for existing React apps. Remix 3's web-standards focus aligns well with this project's goals, but it's a ground-up rewrite with a small ecosystem.
- ❌ **The React path (Remix 2 / React Router) still ships React (~90kB+).** Remix 3 drops React, so the runtime weight problem goes away. It has been stable since October 2026, but it has few established patterns and no Storybook support yet.
- ❌ ~200+ dependencies — no lighter than Next.js for a content site
- ❌ Overkill for read-only pages — the loader/action pattern shines for data mutations, which this site has very few of

---

## I. Marko

**What it is:** An HTML-extended template language created at eBay and open-sourced in 2014. Marko treats HTML as the primary language and adds just enough syntax for reactivity — state declarations, conditionals, loops, and event handlers — inline with the markup. Almost any valid HTML is valid Marko. The modern compiler (`runtime-tags`) applies **fine-grained partial hydration**: only the DOM nodes that are actually reactive receive JavaScript. Static markup ships as pure HTML with zero client-side code.

**Why consider it:** Marko sits in a unique spot — it's closer to "enhanced HTML" than to a JavaScript framework. If the goal is minimal JS and an HTML-first authoring experience, Marko delivers both more aggressively than Astro (no island boundaries to draw) and more transparently than Qwik (no `$()` serialization rules). The template syntax is minimal enough that an agent or a new contributor who knows HTML can read it without knowing Marko specifically. It's been production-proven at eBay scale for over a decade.

**Status (Dec 2026):** Marko 6 (the Tags API, `<let>`/`<const>` syntax used below) has been npm `latest` since mid-2026 (`marko@6.5.4`). Marko 5 apps keep working.

**Netlify:** Static builds deploy as-is to any CDN. For SSR, the Marko Run meta-framework (`@marko/run`) has an official Netlify adapter (`@marko/run-adapter-netlify`). That's less established than Astro's or Qwik's, but it's no longer manual wiring.

**Dependency footprint:** ~50 transitive deps for a Marko + Vite project (`marko`, `@marko/vite`, `vite`). Compiled output has no runtime framework code for static portions.

**CSS approach:** Scoped `<style>` blocks co-located in `.marko` files, similar to Svelte and Astro. Supports vanilla CSS, custom properties, nesting. No Shadow DOM — styles are scoped via generated class name prefixes at compile time, so global theming and `@layer` work normally.

### MRM Example

```
src/
  pages/
    madness.marko              ← Page template (SSR or SSG)
  components/
    match-card.marko           ← Component file
    bracket.marko
  style/
    tokens.css                 ← Shared design tokens
```

```marko
<!-- src/components/match-card.marko -->
<!-- <let/voting=false> declares a reactive state variable in Marko syntax -->
<let/voting=false>

<article class="match-card">
  <div class="band">${input.match.bandA.name}</div>
  <span class="vs">vs</span>
  <div class="band">${input.match.bandB.name}</div>
  <form>
    <button
      type="button"
      onClick() {
        voting = true;
        await fetch('/api/mrm-vote', {
          method: 'POST',
          body: JSON.stringify({ matchId: input.match.id, bandId: input.match.bandA.id }),
        });
        voting = false;
      }
    >Vote ${input.match.bandA.name}</button>
    <button
      type="button"
      onClick() {
        voting = true;
        await fetch('/api/mrm-vote', {
          method: 'POST',
          body: JSON.stringify({ matchId: input.match.id, bandId: input.match.bandB.id }),
        });
        voting = false;
      }
    >Vote ${input.match.bandB.name}</button>
  </form>
  <if=voting><p class="status">Submitting…</p></if>
</article>

<style>
  .match-card {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 1rem;
    padding: 2rem;
    border: 2px solid var(--color-accent);
    border-radius: var(--radius-lg);

    & .vs {
      font-weight: 700;
      align-self: center;
    }
  }
</style>
```

```marko
<!-- src/pages/madness.marko -->
<await(fetch(`${process.env.PAYLOAD_URL}/api/mrm-tournaments?where[year][equals]=2026`).then(r => r.json()))>
  <@then|{ docs }|>
    <const/tournament=docs[0]>
    <h1>Modern Rock Madness 2026</h1>
    <match-card match=tournament.currentMatch />
    <bracket rounds=tournament.rounds />
  </@then>
</await>
```

```ts
// src/components/__tests__/match-card.test.ts
import { render, screen } from '@marko/testing-library';
import MatchCard from '../match-card.marko';

test('renders both band names', async () => {
  await render(MatchCard, {
    match: { bandA: { name: 'Radiohead', id: '1' }, bandB: { name: 'Muse', id: '2' }, id: '99' },
  });
  expect(screen.getByText('Radiohead')).toBeInTheDocument();
  expect(screen.getByText('Muse')).toBeInTheDocument();
});
```

**Tradeoffs:**

- ✅ Fine-grained partial hydration — only reactive DOM nodes ship JS; static content is pure HTML, no opt-in required
- ✅ HTML-first syntax — `.marko` files look like HTML templates; minimal mental overhead for markup-heavy pages
- ✅ Production-proven at eBay scale (powers eBay.com) — not a hobby project
- ✅ Streaming SSR built-in — fast time-to-first-byte for large content pages
- ✅ Scoped `<style>` without Shadow DOM — global CSS and `@layer` work normally
- ✅ `@marko/testing-library` mirrors Testing Library API — familiar testing model
- ⚠️ Smaller community and ecosystem than React, Astro, or Qwik — fewer third-party components and plugins
- ⚠️ Netlify SSR goes through Marko Run's adapter — official, but less widely used than Astro's or Qwik's
- ❌ Lower agent familiarity — Marko's syntax and idioms are underrepresented in Copilot/Claude training data compared to React or Astro
- ❌ No Storybook integration — no official adapter exists; component isolation testing requires alternative tooling
- ❌ Relatively small community outside of eBay — ecosystem growth is slower than Astro or Qwik

---

## J. Elena

**What it is:** A tiny (~2.6kB) progressive web components library from [Ariel Salminen](https://arielsalminen.com) ([arielsalminen/elena](https://github.com/arielsalminen/elena), formerly `getelena/elena`). `@elenajs/core` reached 1.0 in mid-2026 (currently 1.0.1). You define Custom Elements by extending `Elena(HTMLElement)` — a mixin that adds rendering, props, shadow DOM, event delegation, and lifecycle hooks. Static class fields (`tagName`, `props`, `shadow`, `styles`, `events`) configure the component's behavior. The `html` tagged template handles DOM diffing with a fast morph-style patcher. Almost no boilerplate: no decorators, no build-time transforms, no framework runtime — just 2.6kB of browser JavaScript.

**Why consider it:** Elena is the lightest web-component option in this evaluation. Unlike Lit, which ships its own reactive system and template engine (~5kB), Elena's entire runtime is 2.6kB. It embraces the same "HTML loads first, JS enhances" philosophy as Enhance and Lit, but is even more minimal. Its `text` capture feature (automatically reads pre-existing text content from the custom element before first render) is unusually well-suited to a progressive enhancement scenario where the HTML can be server-rendered and the component script loads later. The `@elenajs/ssr` package can render components server-side, and its built-in Eleventy transform integration is a natural fit for 11ty-based architectures.

**Netlify:** Static builds deploy to any CDN. SSR requires Node.js — via Netlify Functions or Edge Functions. There is no official Netlify adapter; deployment setup is manual. The `@elenajs/ssr` package is marked **experimental** and not yet production-ready.

**Dependency footprint:** Zero runtime dependencies for `@elenajs/core` itself — the package.json lists only devDependencies (Rollup, Vitest, Playwright). The compiled output is self-contained. For a project, you'd also need a host framework for routing and page templates (e.g., 11ty), as Elena is a component library, not a site framework.

**CSS approach:** Optional Shadow DOM via `static shadow = 'open'`. Styles can be passed as CSS strings or `CSSStyleSheet` objects via `static styles`, which are adopted via `adoptedStyleSheets` for zero-parse-cost reuse across instances. Without shadow mode, styles live in the document and are scoped by convention. Custom properties pierce Shadow DOM for theming.

### MRM Example

```
src/
  components/
    mrm-match-card.js          ← Elena component (Custom Element)
    mrm-bracket.js
  pages/                        ← (Host framework — e.g. 11ty — provides routing)
  style/
    tokens.css
```

```js
// src/components/mrm-match-card.js
import { Elena, html } from '@elenajs/core';

export default class MrmMatchCard extends Elena(HTMLElement) {
  static tagName = 'mrm-match-card';
  static props = ['band-a-name', 'band-a-id', 'band-b-name', 'band-b-id', 'match-id'];
  static shadow = 'open';
  static styles = `
    :host {
      display: block;
    }
    .match-card {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 1rem;
      padding: 2rem;
      border: 2px solid var(--color-accent);
      border-radius: var(--radius-lg);
    }
  `;

  async vote(bandId) {
    await fetch('/api/mrm-vote', {
      method: 'POST',
      body: JSON.stringify({ matchId: this['match-id'], bandId }),
    });
  }

  render() {
    return html`
      <article class="match-card">
        <div class="band">${this['band-a-name']}</div>
        <span class="vs">vs</span>
        <div class="band">${this['band-b-name']}</div>
        <button @click=${() => this.vote(this['band-a-id'])}>Vote ${this['band-a-name']}</button>
        <button @click=${() => this.vote(this['band-b-id'])}>Vote ${this['band-b-name']}</button>
      </article>
    `;
  }
}
MrmMatchCard.define();
```

```html
<!-- 11ty template: src/_includes/components/match-card.njk -->
<!-- With @elenajs/ssr as an Eleventy transform, the component expands at build time -->
<mrm-match-card
  band-a-name="{{ match.bandA.name }}"
  band-a-id="{{ match.bandA.id }}"
  band-b-name="{{ match.bandB.name }}"
  band-b-id="{{ match.bandB.id }}"
  match-id="{{ match.id }}"
></mrm-match-card>
<script type="module" src="/components/mrm-match-card.js"></script>
```

```js
// test/mrm-match-card.test.js
import { describe, it, expect } from 'vitest';
import '../src/components/mrm-match-card.js';

function createElement(attrs = {}) {
  const el = document.createElement('mrm-match-card');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

describe('MrmMatchCard', () => {
  it('renders both band names', async () => {
    const el = createElement({ 'band-a-name': 'Radiohead', 'band-b-name': 'Muse' });
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain('Radiohead');
    expect(el.shadowRoot.textContent).toContain('Muse');
  });
});
```

**Tradeoffs:**

- ✅ Smallest runtime of all options — 2.6kB with zero transitive runtime dependencies
- ✅ Pure web standards — Custom Elements, Shadow DOM, `CSSStyleSheet` adoption, no framework runtime in production
- ✅ Progressive enhancement by design — `text` capture reads pre-existing DOM before first render; works with server-rendered HTML
- ✅ `@elenajs/ssr` + Eleventy transform integration — components can render server-side in 11ty templates
- ✅ Vitest test suite with 100% coverage — well-tested core
- ✅ Core is stable (`@elenajs/core@1.0.1`)
- ✅ Built-in microtask batching and `updateComplete` promise — familiar async pattern
- ⚠️ Not a full site framework — needs a host (11ty, Astro, or manual HTML) for routing and page templates; same position as Lit
- ⚠️ `@elenajs/ssr` is still pre-release (`1.0.0-alpha.11`) — not production-ready; APIs may change
- ❌ Almost no agent familiarity — Elena is effectively absent from Copilot/Claude training data; agent-generated code will require manual correction
- ❌ Very small ecosystem — minimal third-party components, integrations, or community resources beyond the core repo
- ❌ No Storybook integration — no official adapter; component testing relies on Vitest + happy-dom

---

## K. Next.js inside the Payload app

**What it is:** The public pages live in the **same Next.js app that already runs Payload**: a `(site)` route group next to `app/(payload)`. This is the setup Payload's own website template uses. It differs from [A](#a-nextjs-16), which is a separate Next.js site fetching over HTTP.

**Why consider it:** Most of Next.js's costs in this evaluation (dependencies, React upgrades, Netlify config, Storybook) are already being paid for the admin. Adding public routes to that app adds almost nothing new to maintain, and it gets things a separate site can't:

- **Payload Local API.** Pages call `getPayload()` and query Postgres directly: typed results, no HTTP round trip, no API keys, no CORS. The repo already does this for the public On Demand API (`app/api/v1/ondemand/route.ts`).
- **Drafts and Live Preview.** Several collections already have drafts enabled. `@payloadcms/live-preview-react` and `draft: true` Local API queries give editors a working preview with no extra auth plumbing.
- **One deploy.** One repo, one Netlify site, one `node_modules`, one CI pipeline.

**Netlify:** Already running via `@netlify/plugin-nextjs`. The public domain would point at this app; `ynotradio-admin.netlify.app` would no longer be a separate concern.

**Dependency footprint:** ~0 new deps. It inherits the admin's ~250+.

**CSS approach:** Same as A (CSS Modules or vanilla CSS). Public styles need to stay out of the admin's `custom.scss`, which a separate route group and layout handle.

### MRM Example

```
app/
  (payload)/                 ← existing admin
  (site)/
    layout.tsx               ← public shell (nav, footer, player)
    madness/
      page.tsx               ← Server Component, Local API
      MatchCard.tsx
      MatchCard.module.css
      vote/route.ts          ← POST handler, Local API write
```

```tsx
// app/(site)/madness/page.tsx
import { getPayload } from 'payload';
import config from '@payload-config';

import MatchCard from './MatchCard';

const MadnessPage = async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'modern-rock-madness-tournaments',
    where: { year: { equals: 2026 } },
    limit: 1,
  });
  // ...find the current match for docs[0], render <MatchCard />
};

export default MadnessPage;
```

**Tradeoffs:**

- ✅ No new stack: zero new dependencies, deploys, or CI
- ✅ Local API: typed, direct database access; no public API surface to secure for reads
- ✅ Best editor preview of any option (drafts + Live Preview out of the box)
- ✅ Persistent layouts: an in-page audio player in `(site)/layout.tsx` keeps playing across navigation
- ✅ Storybook and agent support are already set up and proven in this repo
- ⚠️ Couples the public site to the admin: a bad public deploy takes the admin down too, and vice versa. Upgrades must keep both working.
- ⚠️ Public traffic and admin share the same functions and cold starts; heavy pages should use static generation / ISR
- ❌ Still ships React (~90kB+) on every page, the same weakness as A
- ❌ Least evergreen: the public site rides Next.js's and Payload's upgrade cycles

---

## L. SvelteKit

**What it is:** The application framework for Svelte, a compiler that turns `.svelte` components into small, direct DOM-updating JavaScript (no virtual DOM). SvelteKit adds file-based routing, server `load` functions, form actions, and SSR/SSG per route. Current: `@sveltejs/kit@3.4.1`, `svelte@5.60.0` (Dec 2026).

**Why consider it:** It's the main mainstream framework missing from the first version of this evaluation. It sits between Astro and Next.js: real client-side navigation and app-style interactivity like Next, with a much smaller runtime, scoped styles, and syntax close to HTML.

**Netlify:** Official `@sveltejs/adapter-netlify` (7.x), with SSR via Netlify Functions or Edge Functions and per-route prerendering.

**Dependency footprint:** Moderate. `@sveltejs/kit` has 9 direct dependencies plus Vite; a basic project lands well below Next.js.

**CSS approach:** Scoped `<style>` blocks in each `.svelte` file (Astro borrowed this model). Vanilla CSS, nesting, custom properties, and `@layer` all work; `:global()` opts out of scoping.

### MRM Example

```
src/
  routes/
    +layout.svelte            ← shared shell (nav, footer, player)
    madness/
      +page.server.ts         ← load() + form actions
      +page.svelte
  lib/
    MatchCard.svelte
```

```ts
// src/routes/madness/+page.server.ts
export const load = async ({ fetch }) => {
  const res = await fetch(
    `${PAYLOAD_URL}/api/modern-rock-madness-tournaments?where[year][equals]=2026`,
  );
  const { docs } = await res.json();
  return { tournament: docs[0] };
};

export const actions = {
  vote: async ({ request }) => {
    const form = await request.formData();
    // POST matchId + bandId to Payload
  },
};
```

```svelte
<!-- src/lib/MatchCard.svelte -->
<script lang="ts">
  let { match } = $props();
</script>

<article class="match-card">
  <div class="band">{match.bandA.name}</div>
  <span class="vs">vs</span>
  <div class="band">{match.bandB.name}</div>
  <form method="POST" action="?/vote">
    <input type="hidden" name="matchId" value={match.id} />
    <button name="bandId" value={match.bandA.id}>Vote {match.bandA.name}</button>
    <button name="bandId" value={match.bandB.id}>Vote {match.bandB.name}</button>
  </form>
</article>

<style>
  .match-card {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 1rem;
    border: 2px solid var(--color-accent);
  }
</style>
```

**Tradeoffs:**

- ✅ Small runtime with real client-side navigation: a persistent player in `+layout.svelte` is straightforward
- ✅ Form actions work without JS and enhance with `use:enhance`, the same progressive model as Remix and HTMX
- ✅ Scoped styles built in; strong creative-CSS story
- ✅ Official Netlify adapter and official Storybook framework (`@storybook/sveltekit`)
- ✅ Good agent familiarity
- ⚠️ `.svelte` syntax and runes (`$props`, `$state`) are framework-specific; Svelte 4 → 5 was a large migration
- ⚠️ Hydrates by default; pages that need no JS should opt out per route (`export const csr = false`)
- ❌ Separate site from Payload: content over HTTP, previews need wiring (`@payloadcms/live-preview`)

---

## CSS Strategy (Framework-Independent)

Regardless of framework choice, the CSS approach should lean into modern platform features and minimize tooling:

> For moving the existing PHP-site CSS toward this incrementally rather than rebuilding it, see [Chapter 20: Legacy CSS Modernisation](20-legacy-css-modernisation.md).

### Recommended: Vanilla CSS + Design Tokens

```css
/* tokens.css — shared design language */
:root {
  --color-bg: #0a0a0f;
  --color-text: #e8e6e3;
  --color-accent: #ff3e3e;
  --color-accent-glow: oklch(65% 0.25 25 / 0.4);
  --font-display: 'Instrument Sans', system-ui;
  --font-body: system-ui, sans-serif;
  --radius-sm: 4px;
  --radius-lg: 12px;
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 2rem;
}
```

**Modern CSS features to use freely (baseline 2024+):**

- Nesting (`& .child { }`) — eliminates need for Sass
- Container queries (`@container`) — responsive components, not just viewports
- `:has()` — parent selectors, state-driven styling
- `@layer` — cascade control without specificity wars
- `oklch()` / `color-mix()` — perceptually uniform color manipulation
- `@scope` — component-level style scoping without Shadow DOM
- View Transitions API — page transition animations

**What this replaces:**

- No Sass/SCSS needed (nesting + custom properties cover it)
- No CSS-in-JS (scoped styles or `@scope` handle isolation)
- No Tailwind required (but compatible with all options if you want it)
- No PostCSS required for new projects (optional for minification)

### Under consideration: Argot

[Argot](https://argot-css.dev/) (`argot-css`, MIT, by Keith J. Grant) is a small build-time toolkit for plain CSS: an `@import` bundler with linting and minifying, a starter `@layer` scaffold, a shared vocabulary of semantic token names, and a palette generator that makes 16 shades from each seed colour. It's an optional helper for the vanilla CSS + tokens approach above, not a framework, so it isn't scored in the comparison matrix.

- ✅ Fits the plan: the output is a plain CSS file, and the scaffold already uses `@layer` and custom properties. Several token names match the sketch above (`--space-*`, `--font-display`, `--font-body`).
- ✅ Usable in parts. The token names and palette can be generated once and kept as ordinary CSS, with no ongoing dependency.
- ⚠️ Very new: first published November 2026, `0.2.0` as of 2026-12-23, one main author. Its docs call it beta and say token names may change before 1.0.
- ⚠️ The processor overlaps with what Astro and SvelteKit already do through Vite. It's most useful with 11ty, which has no bundler. It adds about 70 dev packages (Stylelint, cssnano, PostCSS) and needs Node 22.18+.

**Leaning:** try the token names and palette generator when writing `tokens.css` for the prototype. Leave the processor out unless 11ty wins and needs a CSS build step.

### Creative Design Enablers

A radio station site should feel alive. Modern CSS enables this without JS:

```css
/* Example: glowing accent on hover */
.match-card:has(button:hover) {
  box-shadow: 0 0 30px var(--color-accent-glow);
  transition: box-shadow 0.3s ease;
}

/* Example: responsive grid that adapts to content */
.bracket {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  container-type: inline-size;
}

/* Example: view transition for page navigation */
@view-transition {
  navigation: auto;
}

::view-transition-old(main) {
  animation: fade-out 0.2s ease;
}
```

---

## Vite & Build Tooling

Vite is not a framework — it's a **build tool** (dev server + bundler) that most modern frameworks now use under the hood. It's not scored as a separate option because choosing a framework already determines your build toolchain:

| Framework          | Build Tool              | Notes                                                                |
| ------------------ | ----------------------- | -------------------------------------------------------------------- |
| Next.js 16         | Turbopack               | Turbopack is the default since v16; Vite not used                    |
| Astro              | **Vite**                | Core build engine                                                    |
| 11ty               | None (or Lightning CSS) | No bundler required; optionally add Vite via plugin                  |
| Enhance            | Architect/Begin         | Custom build; no Vite                                                |
| Lit                | **Vite** (recommended)  | Official Vite starter template                                       |
| Stencil            | Custom (Rollup-based)   | Own compiler; no Vite. v5 (RC) switches to Rolldown                  |
| Qwik               | **Vite**                | Core build engine (Qwik City)                                        |
| Remix              | **Vite**                | Migrated to Vite in v2; official Vite plugin                         |
| Marko              | **Vite**                | `@marko/vite` plugin; first-class integration                        |
| Elena              | Custom (Rollup)         | `@elenajs/bundler` wraps Rollup; zero-config for component libraries |
| Next.js in Payload | Turbopack               | Same build as the existing admin                                     |
| SvelteKit          | **Vite**                | Core build engine (`@sveltejs/kit/vite`)                             |

**What Vite gets us:** Instant HMR during development, fast production builds (Rolldown since Vite 8; this repo is on Vite 8), and native ES module support. For frameworks that use Vite (Astro, Qwik, Lit, Remix), the DX benefit is already baked in — you don't need to think about Vite separately.

For 11ty, Vite is optional and adds complexity that may not be needed for a static site with vanilla CSS. For Next.js and Stencil, Vite isn't part of the picture at all.

**Bottom line:** Vite is a positive signal for the frameworks that use it (fast DX, modern tooling), but it doesn't change the framework-level evaluation. All Vite-powered options already benefit from it in their "Build speed" scores above.

---

## Comparison Matrix

| Criterion                       | Next.js 16            | Astro                                   | 11ty + HTMX            | Enhance                 | Lit                  | Stencil                   | Qwik                      | Remix              | Marko                               | Elena                              | Next.js in Payload            | SvelteKit                                  |
| ------------------------------- | --------------------- | --------------------------------------- | ---------------------- | ----------------------- | -------------------- | ------------------------- | ------------------------- | ------------------ | ----------------------------------- | ---------------------------------- | ----------------------------- | ------------------------------------------ |
| **JS shipped (read-only page)** | ~90kB+                | 0kB                                     | 0kB (14kB w/ HTMX)     | 0kB                     | ~5kB per component   | 0kB (lazy-loads on use)   | ~1kB loader               | ~90kB+             | 0kB                                 | ~2.6kB per component               | ~90kB+                        | ~15–25kB, approx. (0kB with `csr = false`) |
| **npm dependencies**            | ~250+                 | ~80                                     | ~30                    | ~40                     | ~15 (+ host)         | ~60                       | ~90                       | ~200+              | ~50                                 | ~0 runtime (+ host)                | ~0 new (shares admin's ~250+) | ~60                                        |
| **Build tool**                  | Turbopack             | Vite                                    | None                   | Custom                  | Vite                 | Rollup                    | Vite                      | Vite               | Vite                                | Rollup (custom)                    | Turbopack                     | Vite                                       |
| **Netlify support**             | ★★★★★                 | ★★★★★                                   | ★★★★★                  | ★★★☆☆                   | ★★★★☆ (via host)     | ★★★★☆                     | ★★★★☆                     | ★★★★★              | ★★★★☆ (Marko Run)                   | ★★★☆☆ (via host; SSR experimental) | ★★★★★ (already deployed)      | ★★★★★                                      |
| **Build speed**                 | Moderate              | Fast                                    | Fastest                | Fast                    | Fast                 | Fast                      | Moderate                  | Fast               | Fast                                | Fast                               | Moderate                      | Fast                                       |
| **Agent familiarity**           | ★★★★★                 | ★★★★☆                                   | ★★★☆☆                  | ★★☆☆☆                   | ★★★☆☆                | ★★★☆☆                     | ★★★☆☆                     | ★★★★☆              | ★★☆☆☆                               | ★☆☆☆☆                              | ★★★★★                         | ★★★★☆                                      |
| **Component model**             | React (JSX)           | `.astro` (HTML+)                        | Templates (Njk)        | Web Components          | Web Components (Lit) | Web Components (compiled) | Qwik (JSX + `$()`)        | React (JSX)        | Marko (`.marko`, HTML+)             | Web Components (Elena mixin)       | React (JSX)                   | `.svelte` (HTML+)                          |
| **CSS scoping**                 | CSS Modules           | Built-in `<style>`                      | Manual                 | Shadow DOM / `:host`    | Shadow DOM           | Shadow DOM or scoped      | Co-located / scoped       | CSS Modules        | Built-in `<style>` (class-prefixed) | Shadow DOM or light DOM            | CSS Modules                   | Built-in `<style>`                         |
| **Interactivity model**         | Client components     | Islands (opt-in)                        | HTMX attributes        | Progressive enhancement | Reactive properties  | Lazy-loaded handlers      | Resumable (on-demand)     | `<Form>` + loaders | Partial hydration (per-node)        | Progressive enhancement            | Client components             | Hydration + form actions                   |
| **Vendor lock-in**              | High (React + Vercel) | Medium (Astro syntax, Cloudflare-owned) | Low (standards + HTMX) | Lowest (web components) | Low (web standards)  | Low (compiles away)       | Medium (Qwik conventions) | High (React)       | Medium (Marko syntax)               | Low (web standards)                | High (React + Payload)        | Medium (Svelte syntax)                     |
| **Evergreen score**             | ★★☆☆☆                 | ★★★☆☆                                   | ★★★★☆                  | ★★★★☆ (stalled)         | ★★★★★                | ★★★★☆                     | ★★★☆☆                     | ★★☆☆☆              | ★★★☆☆                               | ★★★★☆                              | ★★☆☆☆                         | ★★★☆☆                                      |
| **Creative CSS ceiling**        | High                  | High                                    | High                   | High                    | High                 | High                      | High                      | High               | High                                | High                               | High                          | High                                       |
| **Ecosystem / plugins**         | Massive               | Growing                                 | Mature                 | Small (stalled)         | Moderate             | Moderate (Ionic)          | Small                     | Large              | Small (eBay-driven)                 | Minimal (core 1.0)                 | Massive                       | Large                                      |

### Scoring by stated priority

| Priority             | Weight | Next.js | Astro   | 11ty+HTMX | Enhance | Lit    | Stencil | Qwik   | Remix  | Marko  | Elena  | Next.js in Payload | SvelteKit |
| -------------------- | ------ | ------- | ------- | --------- | ------- | ------ | ------- | ------ | ------ | ------ | ------ | ------------------ | --------- |
| Minimal dependencies | ●●●●●  | 2       | 4       | 5         | 5       | 4      | 4       | 3      | 2      | 4      | 5      | 4                  | 4         |
| Netlify-compatible   | ●●●●○  | 5       | 5       | 5         | 3       | 4      | 4       | 4      | 5      | 4      | 3      | 5                  | 5         |
| Fast (runtime)       | ●●●●○  | 3       | 5       | 5         | 5       | 4      | 5       | 5      | 3      | 5      | 5      | 3                  | 4         |
| Agent-friendly       | ●●●○○  | 5       | 4       | 3         | 2       | 3      | 3       | 3      | 4      | 2      | 1      | 5                  | 4         |
| Evergreen            | ●●●●●  | 2       | 3       | 4         | 4       | 5      | 4       | 3      | 2      | 3      | 4      | 2                  | 3         |
| Creative CSS         | ●●●○○  | 4       | 5       | 4         | 4       | 4      | 4       | 4      | 4      | 4      | 4      | 4                  | 5         |
| **Weighted total**   |        | **79**  | **102** | **106**   | **95**  | **98** | **97**  | **87** | **76** | **89** | **92** | **89**             | **98**    |

_(Weighted total = Σ(score × priority weight). Max possible = 120. Higher is better. December 2026 changes: Enhance Evergreen 5 → 4 (stalled since mid-2024), Marko Netlify 3 → 4 (official Marko Run adapter). Remix is still scored on its React path; see [H. Remix](#h-remix). K and L were added in December 2026. K scores 4 on dependencies because it adds almost none, even though the app it joins has many.)_

### Site-specific criteria (added December 2026)

The priorities above are generic. These three are specific to a radio site edited in Payload:

- **Persistent player:** an in-page audio player that keeps playing while the listener browses. Today "Listen Live" opens Live365 in a new tab (`src/partials/_header.php`). That works with any framework, so this row only counts **if the redesign wants an in-page player**. It needs client-side navigation that keeps one DOM element alive: Next/SvelteKit layouts, Remix routes, Qwik City, or Astro's `<ClientRouter />` with `transition:persist`. With 11ty + HTMX, `hx-boost` plus `hx-preserve` can do it but is fiddly. Pure multi-page sites can't, short of a popup player window.
- **Editor preview:** editors seeing drafts before publishing. Payload has drafts plus Live Preview (`@payloadcms/live-preview-react`, or the framework-agnostic `@payloadcms/live-preview`). Server-rendered options can query `draft: true`; static-only options need a preview function or on-demand build.
- **Live data:** now-playing and MRM vote counts updating without a reload (polling, SSE, or an island).

| Criterion                         | Weight | Next.js | Astro   | 11ty+HTMX | Enhance | Lit    | Stencil | Qwik   | Remix  | Marko  | Elena  | Next.js in Payload | SvelteKit |
| --------------------------------- | ------ | ------- | ------- | --------- | ------- | ------ | ------- | ------ | ------ | ------ | ------ | ------------------ | --------- |
| Persistent player (if wanted)     | ●●●○○  | 5       | 4       | 3         | 1       | 2      | 2       | 4      | 5      | 2      | 2      | 5                  | 5         |
| Editor preview                    | ●●●○○  | 4       | 3       | 2         | 2       | 2      | 2       | 3      | 4      | 3      | 2      | 5                  | 3         |
| Live data                         | ●●○○○  | 4       | 4       | 5         | 3       | 4      | 3       | 4      | 4      | 4      | 3      | 5                  | 4         |
| **Site subtotal** (max 40)        |        | **35**  | **29**  | **25**    | **15**  | **20** | **18**  | **29** | **35** | **23** | **18** | **40**             | **32**    |
| **Combined** (max 160)            |        | 114     | **131** | **131**   | 110     | 118    | 115     | 116    | 111    | 112    | 110    | **129**            | **130**   |
| **Combined, no player** (max 145) |        | 99      | **119** | **122**   | 107     | 112    | 109     | 104    | 96     | 106    | 104    | 114                | 115       |

**What this shows:** with the site-specific criteria, four options are within two points of each other: Astro (131), 11ty + HTMX (131), SvelteKit (130) and Next.js in Payload (129). **The in-page player decides it.** Without a player, 11ty + HTMX and Astro pull clearly ahead. With one, the options that have client-side navigation and editor preview built in (SvelteKit, Next.js in Payload) catch up.

**Not scored: switching over from PHP.** Running the new site alongside PHP and moving a few routes at a time is mostly framework-agnostic on Netlify: proxy rewrites (`status = 200`) send unmigrated paths to the PHP host, and redirects keep legacy URLs working. Next.js in Payload is the exception: it would take over the public domain, so routing to PHP would go through `middleware.ts` or `netlify.toml` in this repo.

---

### Storybook Compatibility

Storybook is used in this project (Storybook 10; 11 is current) for component development and visual testing. Here's how each framework integrates:

| Framework              | Storybook Support  | Details                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js**            | ★★★★★ Native       | `@storybook/nextjs` — first-class. Already configured in this repo.                                                                                                                                                                                                                                                                                             |
| **Astro**              | ★★★★☆ Community    | No official renderer ([open issue](https://github.com/storybookjs/storybook/issues/18356)), but the community [`@storybook-astro/framework`](https://github.com/storybook-astro/storybook-astro) renders `.astro` components server-side via the Container API and supports Astro 5–7. Island components (React, Svelte, Lit) work with the official renderers. |
| **11ty + HTMX**        | ★★☆☆☆ Indirect     | 11ty templates (Nunjucks) have no Storybook integration. Pair with Lit components via `@lit-labs/eleventy-plugin-lit` — then use `@storybook/web-components` for those.                                                                                                                                                                                         |
| **Enhance**            | ★☆☆☆☆ None         | No Storybook integration. Enhance elements are pure functions returning HTML strings — could potentially use `@storybook/server` with a custom renderer, but nothing exists today.                                                                                                                                                                              |
| **Lit**                | ★★★★★ Native       | `@storybook/web-components` — first-class. Lit components are standard Custom Elements with full Storybook support.                                                                                                                                                                                                                                             |
| **Stencil**            | ★★★★☆ Good         | Official `@stencil/storybook-plugin`. Well-documented integration for previewing and testing compiled web components.                                                                                                                                                                                                                                           |
| **Qwik**               | ★★☆☆☆ Experimental | No official integration. Qwik components can be wrapped as web components for basic Storybook usage, but `$()` boundaries and resumability don't translate to Storybook's rendering model.                                                                                                                                                                      |
| **Remix**              | ★★★★☆ Good         | React path uses React components — works with `@storybook/react`. Route loaders/actions aren't testable in Storybook, but UI components are. Remix 3 (non-React, stable since Oct 2026) has no Storybook support.                                                                                                                                               |
| **Marko**              | ★☆☆☆☆ None         | No official Storybook adapter. Marko components are compiled `.marko` files with no Storybook renderer. Component isolation testing relies on `@marko/testing-library` (Node.js) rather than a browser-based tool.                                                                                                                                              |
| **Next.js in Payload** | ★★★★★ Native       | Already configured in this repo (`@storybook/nextjs`).                                                                                                                                                                                                                                                                                                          |
| **SvelteKit**          | ★★★★★ Native       | Official `@storybook/sveltekit` framework, with SvelteKit module mocks.                                                                                                                                                                                                                                                                                         |
| **Elena**              | ★☆☆☆☆ None         | No official Storybook adapter. Elena components are Custom Elements tested with Vitest + happy-dom. No browser component sandbox available.                                                                                                                                                                                                                     |

**Key takeaway:** If Storybook is a hard requirement for the component development workflow, **Lit** and **Next.js** have the best support. **Astro** now works end to end through the community `@storybook-astro/framework` package (`.astro` templates and islands), with the risk of relying on a non-official renderer. **11ty + HTMX** would need Lit components for anything that needs Storybook coverage. **Marko**, **Elena**, and **Enhance** have no Storybook integration — testing requires Node.js-based rendering tools instead.

---

## Observations

**Astro and 11ty+HTMX score highest** for this specific project. They diverge on philosophy:

- **Astro** gives you a modern, component-driven DX with scoped styles and island interactivity — closest to the "component-driven codebase" the problem statement asks for, while still shipping minimal JS. Its `.astro` syntax is very close to HTML and easy for agents to work with. The island model means you could even use a Lit web component for the bracket visualization and keep everything else as zero-JS templates. The main new consideration is Cloudflare ownership: no effect on Netlify so far, but it's the dependency to watch.

- **11ty + HTMX** is the most radically simple and dependency-free option. It embraces HTML as the application language. The tradeoff is that you lose built-in component scoping and composition patterns — you'll rely more on conventions and discipline than framework guardrails. HTMX's approach to interactivity (server returns HTML fragments) is elegant and fits the "mostly read-only" nature of the site perfectly. The Build Awesome rename and htmx 4 are churn in naming and versions, not in approach: 11ty 3.x and htmx 2.x are both still the stable `latest` releases.

**Lit** scores well and is notable as a **complementary pick** rather than a standalone site framework. Lit components are true web components that can be dropped into Astro islands, 11ty pages, or even the existing PHP site during the transition. If the bracket visualization or vote form needs rich client-side behavior, a Lit component is the most portable way to build it — and it can move with you if you switch site frameworks later.

**Stencil** and **Enhance** both champion web standards but from different angles — Stencil as a compile-away TypeScript component system, Enhance as an SSR-first HTML framework. Both have smaller ecosystems and are better suited for teams with specific design-system needs. For a solo-maintainer content site, the ecosystem tradeoff is harder to justify. Enhance has also had no releases since mid-2024, which takes it out of contention for new work. Stencil 5's server rendering is worth a look once it leaves RC.

**Qwik** has the most innovative runtime model (resumability), but its ~1kB advantage over Astro's 0kB only matters on pages that need interactivity — and most of this site's pages don't. The `$()` serialization boundaries add a learning curve that doesn't pay off for a mostly-static site.

**Next.js** is the safe choice but carries the most weight for what is fundamentally a content site. It would make sense if the site had complex client-side state, real-time features, or heavy interactivity — but it doesn't.

**Remix** scores similarly to Next.js — it's still React, still ~200+ dependencies, still ~90kB runtime. Its `<Form>`-based mutations are philosophically closer to HTMX and the web platform than Next.js's client components, and Remix 3 (stable since October 2026, no React) is now a genuine web-standards option. But it's brand new, has no Storybook support, and agents barely know its APIs. For a mostly-read-only content site, the React path offers the same overhead as Next.js, and Remix 3 is a bigger unknown than Astro or 11ty. Revisit once it has a year of production use.

**Marko** scores between Qwik and Remix — its fine-grained partial hydration is technically impressive (only reactive DOM nodes ship JS, without any island boundaries to draw), and its HTML-extended syntax has minimal cognitive overhead. The production pedigree at eBay is a real credibility signal, and Marko 6 being the default plus an official Netlify adapter (via Marko Run) moved it past Qwik in December 2026. The remaining blockers for this project are:

- **Ecosystem size** — small community outside of eBay; fewer third-party components and plugins than Astro or Qwik
- **No Storybook integration** — this project relies on Storybook for component development; Marko has no adapter
- **Low agent familiarity** — Copilot and Claude have limited Marko training data, increasing the risk of agent-generated errors

Worth revisiting if the ecosystem matures, but not a frontrunner today.

**Elena** has the smallest runtime footprint of any option here (2.6kB, zero transitive runtime deps) and the cleanest progressive enhancement story — HTML loads first, Elena hydrates only where needed, and the `text` capture feature means components work naturally with server-rendered markup. Its `@elenajs/ssr` package plus Eleventy transform integration makes it a natural pairing with 11ty, extending the strongest-scoring option in this evaluation with a capable component layer. The core went 1.0 in mid-2026, but the blockers are still significant: `@elenajs/ssr` is still alpha, agent familiarity is essentially zero, and the ecosystem is tiny. Like Lit, Elena is better evaluated as a **complementary component layer** within a 11ty or Astro site than as a standalone framework choice — and for that role, Lit's maturity, ecosystem, and `@storybook/web-components` support give it a meaningful edge today.

**Next.js inside the Payload app** changes how Next.js should be judged. As a separate site it's the heaviest option. Inside the existing app it adds almost nothing new to maintain, gets the Local API and editor preview for free, and has the best site-specific score (40/40). The costs are React on every page and coupling the public site's uptime and upgrades to the admin's. If the redesign wants an in-page player and rich editor previews, this is the pragmatic pick.

**SvelteKit** is the strongest standalone option once the site-specific criteria count: Next.js-style navigation and layouts, a much smaller runtime, scoped CSS, an official Netlify adapter and official Storybook support. Its weakness for this project is the same as Astro's: content comes over HTTP, and previews need wiring.

### A hybrid note

These options are not mutually exclusive with the Payload deployment. Payload runs its own Next.js app at `ynotradio-admin.netlify.app`. The public site can be a completely separate project using any of these frameworks, deployed as a separate Netlify site, fetching content from Payload's API. This is already the implied architecture.

---

## In-Place Migration (Iterating While PHP Stays Live)

Whatever framework wins, the PHP site can't be swapped out in one release. This section looks at what Modern Rock Madness tried in March 2026 and proposes a pattern for the rest of the site.

### What MRM did

| Layer      | Change                                                                                                                                                                                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data       | PHP read models switched to Payload's Postgres behind `ModernRockMadnessFactory` (#369); tournament config moved from `_mrm_config.php` into Payload (#432).                                                                                               |
| Components | Three vanilla custom elements in `src/js/components/` (#367): `<mrm-bracket-match>`, `<mrm-scoreboard>`, `<mrm-match-card>`. PHP partials render them with attributes; `mrm-vote-bridge.js` turns their `mrm-vote` events back into the old PHP form POST. |
| Preview    | `madness_sandbox.php` (#423): a dry-run page editors reach through a signed Payload Preview link. The same mechanism was later reused for the Year End Poll (`src/lib/YearEndPollPreview.php`).                                                            |
| Tests      | Vitest (`test/legacy-js/`), Storybook stories next to each component, and Playwright specs (`e2e/mrm-*.spec.ts`).                                                                                                                                          |

### How well it worked

**Worked:**

- **Data layer swap.** Fully effective. It became the template for every other collection, and PHP now reads only Postgres.
- **Iterating on widgets.** The components shipped mid-tournament and took fixes quickly (#454 sponsor names, #476 percentage drift) with tests and stories behind them.
- **Signed preview.** Editors can try a change before it's public, and the pattern carried over to the Year End Poll.

**Didn't:**

- **It stopped at three widgets.** No other page adopted the pattern, and `src/js/components/` hasn't changed since 2026-03-23. Routing, page shell, auth (Auth0 in PHP) and the vote handler are all still PHP. It modernised parts of one page, not pages.
- **Duplication instead of reuse.** The Payload admin got React re-implementations (`payload/src/features/mrm-shared/AdminBracketMatch.tsx`, "React equivalent of the `<mrm-bracket-match>` web component", and `AdminScoreboard.tsx`) that stay in sync only through shared CSS class names.
- **No build or packaging.** Hand-written IIFEs loaded as separate `<script>` tags with `filemtime` cache-busting. The intended entry point, `mrm-components.js`, uses CommonJS `require()`, is never loaded by any page, and is dead code.
- **Inconsistent encapsulation.** The bracket uses light DOM (to reuse `madness.css`), the card uses Shadow DOM.

**Verdict:** the data migration and preview pattern were effective and are worth repeating. Component-level migration on its own was not: it improved what was already inside a PHP page but never moved a page off PHP, and it created a second implementation for the admin.

### Recommended pattern: page-by-page replacement behind a proxy

Put the new site in front of the domain and move one page (route) at a time, with PHP as the fallback for everything not yet migrated:

1. **The new site answers first.** Point `www.ynotradio.net` at the new site on Netlify and give the PHP host its own name (e.g. `legacy.ynotradio.net`). Anything the new site doesn't serve is proxied to PHP:

   ```
   # _redirects: Netlify serves the new site's own routes first; everything else goes to PHP
   /*  https://legacy.ynotradio.net/:splat  200
   ```

   For Next.js inside the Payload app, the equivalent is a `fallback` rewrite in `next.config.mjs`, which only applies when no Next.js route matches. Migrating a page means adding its route; rolling back means deleting it. Visitors never see a different hostname, so existing URLs keep working. **One prerequisite:** PHP builds absolute URLs, including the Auth0 `redirect_uri`, from `$_SERVER['HTTP_HOST']` (e.g. `src/madness.php`). Behind the proxy that would be the legacy hostname, so PHP needs a configured public host (or to trust `X-Forwarded-Host`) before the switch.

2. **Preview each page before it goes live.** Reuse the MRM sandbox idea: each new page is reachable through Netlify deploy previews and a signed Payload Preview link before its route ships.

3. **Make both sides look the same.** Use the [Chapter 20](20-legacy-css-modernisation.md) design tokens on both sides so a visitor moving between a new page and a PHP page doesn't notice. Match the header and footer early, since every page uses them.

4. **One implementation per widget.** Anything that has to appear on both PHP and new pages during the transition should be a bundled web component (Lit, or the chosen framework's custom-element output) used by the PHP partial, the new site, and the Payload admin, not re-written for each.

5. **Migrate the simplest pages first.** Start with read-only pages (concerts, DJs, schedule, CD of the Week, stories), then pages built from Payload Pages content. Leave Auth0-backed voting (MRM, Top 11, Year End Poll) for last, so the Auth0 sign-in callback stays on PHP until nothing else needs it.

This works with every option in this evaluation, so it doesn't change the scores. It does favour frameworks that can mix static pages with server-rendered and proxied ones on Netlify (all of the top four can).

### Alternative: one-shot port to Netlify

Move everything to Netlify in one go, with no CSS or component cleanup. Netlify can't run PHP, so this is a port, not a move: every page is rewritten in the target framework but produces the same HTML.

**Size of the PHP site (Dec 2026):** 33 page files (~1,700 lines), 37 partials (~2,100 lines), 2 controllers (~660 lines). The 13 Postgres implementations in `src/models/implementations/` hold about 75 plain SQL queries against Payload's tables. These can be copied nearly unchanged into Node's `pg` client, which is faster and safer than rewriting them as Payload queries. Front-end assets (`src/js`, images, CSS) are copied as-is, and the three `.htaccess` rules (lowercasing, trailing slashes, URLs without `.php`) become Netlify redirects.

| Work                                                                                                                                | Days       |
| ----------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Shared layout (header, footer, ads, now playing), static files, redirects                                                           | ~1         |
| ~15 simple pages (static or one query)                                                                                              | 1–2        |
| ~10 data-heavy pages (home, concerts, schedule, DJs, music, CD of the Week, On Demand, Pages, MRM view, staff picks)                | 2–3        |
| Interactive pages: Auth0 sign-in, MRM voting + sandbox + signed preview, Top 11 voting, Year End Poll, contact form                 | 4–6        |
| Parity checks: Playwright suite pointed at the new site, screenshot comparison of every route against PHP, key PHPUnit tests ported | 2–3        |
| Switchover: DNS, Auth0 callback URLs, environment variables                                                                         | ~1         |
| **Total (agent-written, maintainer-reviewed)**                                                                                      | **~11–16** |

**Risks:**

- **Email.** The contact form and Year End Poll use PHP `mail()`, which relies on the PHP host's mail server. Netlify has none, so this needs an email provider.
- **Auth0 sign-in** moves from the PHP SDK to a Node one, and voting must still allow one vote per person.
- **Timing.** Avoid MRM (March), Top 11 and Year End Poll voting windows.
- **Rollback** stays cheap if the PHP host is kept running: switching back is a DNS change.

**Compared with page-by-page replacement:** about the same total work, done at once. It needs no proxy and no fix for how PHP builds URLs, but it's one big switchover with an all-or-nothing test pass. Port into the framework you intend to keep, or you'll port twice. Next.js inside the Payload app is the cheapest target (already on Netlify, already connected to Postgres, already in CI); Astro's templates are the closest to PHP for a line-by-line translation.

---

## JavaScript Guidelines for the Redesign

Adapted from Alex Russell's [Contemporary Web Architecture Repair Playbook](https://infrequently.org/2026/12/contemporary-web-architecture-repair-playbook/) (Dec 2026). It is written for teams rescuing SPA-heavy sites, so these are the parts that apply to starting fresh. They cover the public site only, not the Payload admin, which is an editor tool with long sessions.

- **Budget JavaScript per page, enforced in CI from the first commit.** Start at 20 kB gzipped of first-party script. (The article sets no total budget; it uses 20K gzipped as the size above which a script deserves an audit.) Going over needs a written reason in the PR.
- **HTML first.** Voting, polls and other forms work as plain HTML form posts, then get enhanced. Client-side behavior lives in small islands or web components, loaded only on the pages that use them.
- **Recent browsers only.** Support a rolling window (the article suggests 18 months or less), with no polyfills. Check analytics for the real device mix and revisit yearly.
- **Test on a cheap Android phone**, not only a laptop.
- **Check session length before choosing client-side navigation.** The article's rule of thumb: if most sessions have fewer than ten navigations, plan a path away from SPA technology. This bears directly on the in-page player question below.

**Suggested default:** keep "Listen Live" as a link or popup and prototype Astro and 11ty + HTMX, unless analytics show long sessions or an in-page player is a firm requirement.

---

## Next Steps

1. **Decide on the player.** Does the redesign need an in-page audio player that survives navigation, or is a "Listen Live" link or popup enough? Check session length in analytics first (see [JavaScript Guidelines](#javascript-guidelines-for-the-redesign)). Without an in-page player, prototype **11ty + htmx** and **Astro**. With one, prototype **SvelteKit** and **Next.js in the Payload app** (Astro with `transition:persist` is the fallback).

2. **Pick one or two to prototype.** Build the concerts page and one interactive feature (MRM voting or Top 11) in the chosen framework(s), deployed behind the [PHP proxy](#recommended-pattern-page-by-page-replacement-behind-a-proxy) so the prototype runs alongside the real site. A day of prototyping will reveal more than any evaluation document. Use the pair from step 1, with **Lit 3** for any client-side widget on the 11ty or Astro path. Pin to stable releases (11ty 3.x, htmx 2.x or 4.x, Astro 7, SvelteKit 3), not the Build Awesome v4 alpha or a Qwik/Stencil RC.

3. **Validate Netlify deployment.** Deploy the prototype to a Netlify preview site to confirm build times, function behavior, and CDN caching.

4. **Test with real Payload data.** Fetch from the Payload REST API on a preview deploy (read [ENV_FILE_REFERENCE](../ENV_FILE_REFERENCE.md) before pointing anything at a Neon branch). The PHP site now reads only Payload's Postgres, so the prototype and the live site see the same content.

5. **Evaluate agent workflow.** Have an agent build a second page in the prototype to assess how well the framework supports AI-assisted development.

6. **Re-check in mid-2027.** Things likely to move scores: htmx 4 becoming npm `latest`, Build Awesome v4 going stable, Stencil 5 and Qwik 2 leaving RC, Remix 3 maturing, and whether Astro's Netlify adapter keeps pace under Cloudflare.
