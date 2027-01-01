# Architecture

Commander 2x2 is a small static site. Every page is rendered to HTML at build time from files in this repository. Nothing runs on a server at request time, and there is no database or CMS. For the reasoning behind this, see the [ADRs](adr/README.md).

## Stack

| Concern         | Choice                                                                                | Where                                                   |
| --------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Framework       | [Astro](https://astro.build) 7, static output                                         | `astro.config.mjs`                                      |
| Hosting         | Vercel, through `@astrojs/vercel` (with `imageService: true`)                         | `astro.config.mjs`                                      |
| Content         | Markdown                                                                              | `src/content/`                                          |
| Data            | JSON files validated with Zod (`astro/zod`)                                           | `src/data/`, `src/schemas/`                             |
| Styling         | Tailwind CSS v4 (through `@tailwindcss/vite`) + daisyUI 5 + `@tailwindcss/typography` | `src/styles/global.css`                                 |
| Icons           | `@lucide/astro`                                                                       | components                                              |
| Analytics       | PostHog (production only) + Vercel Speed Insights                                     | `src/components/PostHog.astro`, `BaseLayout.astro`      |
| Type-checking   | TypeScript strict (`astro/tsconfigs/strict`), `astro check` runs in `pnpm build`      | `tsconfig.json`                                         |
| Lint and format | ESLint 10 (flat config) + Prettier + markdownlint                                     | `eslint.config.js`, `.prettierrc`, `.markdownlint.json` |

`site` is set to `https://www.commander2x2.org` (the host production serves; the bare domain redirects to it) in `astro.config.mjs`. `BaseLayout` and the sitemap resolve absolute URLs against it (`public/robots.txt` hardcodes the sitemap URL, so keep it in sync). Pages build to `<route>/index.html` (Astro's default `directory` format), but links, canonical URLs and the sitemap all use the no-trailing-slash form (`/regras`).

## Data flow

```text
 src/data/*.json ──┐
                   ├─► src/data/index.ts ──► page frontmatter ──► components ──► static HTML
 src/schemas/*.ts ─┘   Schema.parse(json)    (src/pages/*.astro)    (props)       (dist/)
 (Zod + domain logic)  once, at build time

 src/content/regras/index.md ──── direct import ─────────► /regras
```

- **Validated data.** `src/data/index.ts` parses every JSON file with its schema (`DecksDataSchema`, `EventsDataSchema`, `LeaderboardDataSchema`, `ChampionsDataSchema`, `BanlistDataSchema`) and exports the typed result. Pages import from there. A schema violation fails the build, which is how bad data gets caught in CI. Component props reuse the `z.infer` types instead of redeclaring the shapes.
- **Domain logic** sits next to its schema: `calculateScore()`, `rankPlayers()` and `calculatePot()` are in `src/schemas/leaderboard.ts`, and `findSeasonFinal()` is in `src/schemas/event.ts`.
- **One generated route.** `src/pages/hall-da-fama/[season].astro` builds a page for each season that ended before the current one (`getPastSeasons()`); the sitemap adds the same routes.
- **Time-dependent output is frozen at build time.** The "upcoming vs past" split on `/eventos` and the "next event" on `/hall-da-fama` come from `splitEvents()` (`src/schemas/event.ts`). It compares each event's `YYYY-MM-DD` date with today's date in São Paulo during the build, and the event day itself still counts as upcoming. After an event date passes, the site only reflects it on the next deploy.
- **No content collections.** Rules are imported directly as a module. The FAQ is a hardcoded array in `faq.astro`.

## Page anatomy

Every page follows the same shape:

```astro
<BaseLayout title="…" description="…">
  <main class="container mx-auto px-4 py-16">…</main>
</BaseLayout>
```

`BaseLayout.astro` owns everything cross-cutting:

- `<head>` meta, OpenGraph and Twitter tags. Pages pass only `title`, `description` and optionally `keywords`. The canonical URL comes from the page's own path against `site`, and `title` gets a "| Commander 2x2" suffix, so pages pass only the short title
- JSON-LD structured data
- the global stylesheet
- the dismissible `TopBanner` (hidden per session through `sessionStorage`)
- the `Header` and `Footer` around the page content
- PostHog and Speed Insights

The navigation (`Header` / `Navigation`) is driven by `src/config/navigation.ts`.

`robots.txt` is a static file in `public/`. The sitemap is generated by the `src/pages/sitemap.xml.ts` endpoint. It lists every `src/pages/*.astro` file automatically (through `import.meta.glob`). A `lastmod` map in that file gives pages backed by a data file that file's `updatedAt`.

## Images

- Card images are remote, from `cards.scryfall.io`, the only allowed remote domain (`image.domains`). They are optimized through Astro's `<Image>` and, in production, Vercel's image service.
- Local images that need processing live in `src/assets/`. Files served as-is live in `public/`.
- Known issue: in `pnpm dev`, `/_image` returns 500 for Scryfall images. Production is unaffected.

## Styling

Tailwind v4 is configured in CSS, not in a JS config file. `src/styles/global.css` loads Tailwind, the typography plugin and daisyUI, and defines one custom daisyUI theme named `custom` (light, primary `#f3a916`). `<html data-theme="custom">` is set in `BaseLayout`. Long-form content uses the `prose` classes.

## Build, CI and deploy

- `pnpm build` runs `astro check && astro build`. Output goes to `dist/`, with Vercel output in `.vercel/`.
- **CI** (`.github/workflows/ci.yml`, on every push to `main` and every PR): `pnpm install --frozen-lockfile`, then `build`, `lint`, `format:check`, `lint:md`. Node comes from `.nvmrc` and pnpm from `packageManager`.
- **Deploy:** Vercel's Git integration builds every push to `main` for production and creates a preview deployment for each PR.
- **Environment:** `PUBLIC_POSTHOG_API_KEY` (see `.env.example`) is only needed in production.
