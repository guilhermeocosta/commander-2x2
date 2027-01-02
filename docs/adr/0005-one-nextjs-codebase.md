# 0005. One Next.js codebase for the site and the matchmaker

- **Status:** Accepted
- **Date:** 2027-01-02
- **Supersedes:** [0001](0001-static-astro-site-on-vercel.md), once the domain switches to the new app

## Context

Commander 2x2 has two codebases: this static Astro site, and the matchmaker that runs the events (Next.js, React, Postgres). Keeping them apart duplicates work:

- The ranking schema exists in both repos, so a new field needs a PR in each.
- Each event is entered twice, in `events.json` and in the matchmaker's admin.
- Results are exported from the matchmaker to a file and committed here by hand.

The season ranking, the Top 4 final and future player accounts need a server, which ADR 0001 named as the reason to revisit it. A UI revamp is also planned, and with two codebases it would have to be built twice.

We considered:

- **Moving the matchmaker into Astro.** Astro supports it, but about 2,300 lines of login, results and round control would be rewritten. That is the code that can't fail during an event.
- **One repo with two apps.** The least work now, but it keeps two component systems, so the revamp is still built twice.
- **Staying split.** No work now, but every duplication above stays.

## Decision

Move the site into the matchmaker's codebase and use its stack for everything: Next.js, React, Tailwind and daisyUI, hosted on Vercel, with Postgres on Neon.

- The matchmaker's repo survives and is renamed `commander-2x2`. This one is archived.
- Public pages are still generated ahead of time, and their URLs don't change.
- Pages are ported with their current look. The revamp comes after the domain switch.
- The rules, banlist and decks stay as files in git ([ADR 0002](0002-json-files-as-data-store.md)), validated at build time ([ADR 0003](0003-zod-validation-at-build-time.md)). Moving the ranking and the calendar to the database will get its own ADR.

## Consequences

- There is one schema, one set of components and one deploy. The revamp is built once.
- The rewrite falls on about 1,850 lines of presentational markup that the revamp would replace anyway. The event code is left alone.
- Public pages get heavier: from about 5 KB of script, plus analytics, to roughly 137 KB compressed, the size of the matchmaker's simplest page today. We accept this.
- The site and the events now share a build and a deploy, so a bad change can affect both. Nothing is merged on event days, except to fix a broken event.
- Contributors need some React to change pages. Editing the data files works as before.
- Until the switch, the Astro site stays in production. It is also the rollback if the switch goes wrong.
