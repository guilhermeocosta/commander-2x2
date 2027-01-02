# Unification plan: one codebase for the site and the matchmaker

- **Status:** Direction approved by the organizer on 2027-01-02. Phases 1 and 2 are done. Later that day, the organizer moved the switch (phase 3) to before the 2027-01-16 event.
- **Date:** 2027-01-02
- **Scope:** step 1, merging the two codebases. Step 2, the UI revamp, is only covered where step 1 affects it.

## Summary

- **Stack:** use the matchmaker's (Next.js, React, Postgres). "It has more features" is not the reason; the reasons are in [Stack decision](#stack-decision).
- **Order:** merge the code first and keep the data where it is. Move the ranking and the calendar to the database afterwards, as a separate phase.
- **Look:** port the public pages as they are. Redesign only once everything is in one place.
- **Timing:** the new app takes over `www.commander2x2.org` in the week of January 4, with a rehearsal by January 10. The January 16 event runs on it, at the same address as before. See [Phase 3](#phase-3-switch-over-before-the-january-16-event).

## Where we are

|                  | Site (`commander-2x2`)             | Matchmaker (`commander-2x2-matchmaking`)         |
| ---------------- | ---------------------------------- | ------------------------------------------------ |
| Stack            | Astro 7, fully static              | Next.js 16, React 19, Neon Postgres, Drizzle     |
| Styling          | Tailwind 4, daisyUI 5, light theme | Tailwind 4, daisyUI 5, dark theme only           |
| Size             | 1,852 lines of `.astro`, 482 of TS | 4,722 lines of UI and actions, 4,099 of the rest |
| Tests            | None                               | 2,851 lines, mostly on pairing and scoring       |
| Data             | 5 JSON files and the rules, in git | Events, players, rounds, results, audit log      |
| Who changes data | Two people, through PRs            | The admin and the players, in the app            |
| Host             | `www.commander2x2.org`             | `matchmaking.commander2x2.org`                   |

Three things are already duplicated, and that is the real cost of staying split:

1. **The ranking schema.** `src/core/export.ts` in the matchmaker holds a strict copy of the site's `src/schemas/leaderboard.ts`. Adding `goalEvents` to the site needed a second PR in the matchmaker before exports would work.
2. **The event.** An event is typed once into `events.json` and again in `/admin`, with nothing linking the two.
3. **The results.** They live in the database, are exported to a file, and are committed by hand to the site, which the matchmaker then downloads from GitHub to get its player list.

## Stack decision

### Options

| Option                         | What gets rewritten                                                 | Main problem                                        |
| ------------------------------ | ------------------------------------------------------------------- | --------------------------------------------------- |
| **A. Site moves into Next.js** | 1,852 lines of presentational `.astro`                              | Public pages ship much more JavaScript              |
| **B. Matchmaker into Astro**   | About 2,300 lines tied to Next: auth, server actions, routes, pages | Rewrites the code that must not fail on event day   |
| **C. Monorepo with two apps**  | Almost nothing                                                      | Two component systems, so the revamp is built twice |
| **D. Stay split**              | Nothing                                                             | Keeps all three duplications                        |

### Decision: A

- **It rewrites the code we plan to replace anyway.** The revamp will redo the site's markup. Option B spends the effort on login, results and round control, which the revamp doesn't need to touch.
- **The site is the easy side to move.** It has three small scripts and no server code. Its schemas and scoring logic are plain TypeScript and move almost unchanged.
- **The roadmap needs a server.** Season ranking, the Top 4 final and player accounts all do. [ADR 0001](adr/0001-static-astro-site-on-vercel.md) already says such features would reopen the Astro decision.

### The case against it

- **Page weight.** Measured on production builds: a site page loads about 5 KB of inline script (plus PostHog). The matchmaker's simplest page loads **137 KB of compressed JavaScript**. Public pages would still be prerendered, so text appears quickly, but phones download and run more.
- **Shared failures.** Today a bad matchmaker deploy can't break the rules page. Afterwards, one build and one deploy cover both.
- **Astro could do it.** It supports React components, server actions with Zod validation, and server-rendered pages next to static ones. Option B is more work and more risk, not impossible.

**What would change this decision:** if lightweight public pages matter more to you than accounts and live features, choose C and accept two UIs. If the matchmaker were still unwritten, B would be a strong option.

## Target shape

```text
src/
  app/
    (site)/      /, /regras, /banlist, /faq, /eventos, /hall-da-fama, /campeoes, /decks, /jogar
    e/[code]/    player pages and projector
    admin/       organizer
    api/
  core/          pairing, standings, ranking, seasons: pure TypeScript with tests
  content/       rules (Markdown)
  data/          banlist, decks, events, leaderboard, champions (JSON, checked at build)
  db/            Drizzle schema, queries, migrations
  components/    shared React components
```

- **Public URLs don't change**, so links and search results keep working. None of the existing routes collide except `/`.
- **One root layout**, with the light or dark theme set on a wrapper per area. Two root layouts would depend on a Next feature that is still experimental (`global-not-found`) for the 404 page.
- **`/eventos` gets better.** "Upcoming" and "past" can refresh on a schedule instead of waiting for the next deploy.

## Phases

Each phase can ship on its own, and the work can stop after any of them.

### Phase 0: before everything else

The login limit for the matchmaker's admin, and this plan. The stack decision is [ADR 0005](adr/0005-one-nextjs-codebase.md), superseding 0001 once the domain switches.

### Phase 1: foundation (about 3 PRs, in the matchmaker repo)

1. Import the site's `src/data`, `src/content` and `src/schemas`, with their git history. That history is the audit trail for the banlist and the ranking ([ADR 0002](adr/0002-json-files-as-data-store.md)).
2. Keep one ranking schema and delete the copy in `export.ts`. Add tests for `rankPlayers()` and `calculatePot()`, which have none.
3. Add the public layout: header, footer, top banner, metadata, and the current light theme (kept only until the revamp).

**Done when** invalid data still fails the build and `pnpm check` passes.

### Phase 2: port the pages (about 4 PRs)

The eight public pages, the past-season pages, the sitemap, `robots.txt`, social tags, structured data and analytics. Same look, same text. They go live on the matchmaker's host, hidden from search engines, while the Astro site keeps serving the real domain.

**Done when** each page's text, links and metadata match the Astro version in an automated comparison, and it looks the same on a phone and a desktop.

### Phase 3: switch over, before the January 16 event

| When           | What                                                                                                                   | Who       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- | --------- |
| By Mon, Jan 4  | Code: home page at `/`, event code page at `/jogar`, "Jogar" button, player list read from the local file              | Agent     |
| Tue, Jan 5     | Content freeze in the old repo, last copy, and the merge into `main`                                                   | Both      |
| Wed, Jan 6     | Point `www.commander2x2.org` at the new app                                                                            | Organizer |
| By Sun, Jan 10 | Full rehearsal, with real phones                                                                                       | Organizer |
| Wed, Jan 13    | Decision: if the rehearsal passed, the event runs on the new app. If not, go back to the version from before the merge | Organizer |
| Jan 14 to 16   | No merges (D4)                                                                                                         | Both      |
| After Jan 16   | Redirect `matchmaking.commander2x2.org` to `www`, rename the repos, archive the old one                                | Both      |

**The event keeps its address.** Until after January 16, everything for the event stays on `matchmaking.commander2x2.org`, and the "Jogar" button leads there. A phone is recognized by a cookie that belongs to one address, so a player who joined on one and came back through the other would look like a new player. It also means that undoing the move of `www` doesn't touch the event.

**Rollback**, in two independent parts:

- **Public site:** point `www` back at the Astro project, which stays deployed until the event has gone well.
- **Event app:** go back to the deployment from before the merge, in Vercel. This is safe because the unification changes nothing in the database. It also removes the public pages, so point `www` back at Astro first.

**Done when** the rehearsal passes on the new app and the January 16 event has run on it.

### Phase 4: one source for events and ranking

1. One event record: what `/eventos` shows and what the admin runs become the same thing.
2. Closing an event updates the ranking, with no file to download or commit.
3. The Top 4 final runs in the app. This is needed by the June final, whatever happens to the rest of this plan.
4. Every person gets one permanent player record, which a future account can attach to.
5. Each event has a "counts for the season" switch, so rehearsals never score.
6. Correcting a result in a closed event recalculates the ranking. Dice rolls and manual adjustments have their own fields.
7. A JSON copy of the ranking is saved to git after each event, in a way that does not trigger a deploy (D4). This needs a GitHub token with access to this repo only.

2026 comes in as fixed totals: the site only has season totals for it. From `2027-1` on, totals are calculated from results, as long as every event is run in the app.

**Done when** the calculated `2027-1` ranking matches `leaderboard.json` exactly.

### Step 2: UI revamp

It can start after phase 3 and doesn't depend on phase 4. By then there is one set of components and one deploy.

It starts with 2 or 3 visual directions for the home page and a live round. The organizer picks one before any real page changes. The result is dark everywhere, so the light theme goes away; long texts like the rules need extra care to read well.

## Decisions

Made by the organizer on 2027-01-02.

| #   | Topic             | Decision                                                                                                         | Why                                                                                            |
| --- | ----------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| D1  | Stack             | Next.js for everything, accepting heavier public pages.                                                          | Rewrites markup the revamp replaces anyway, and leaves the event-day code alone.               |
| D2  | Repo              | The matchmaker's survives, renamed to `commander-2x2` at the switch.                                             | It already has the database and secrets, and the old site stays untouched as a rollback.       |
| D3  | Editorial content | Rules, banlist and decks stay in git, edited through PRs.                                                        | History, review and backup for free.                                                           |
| D4  | Event days        | No merges, except to fix a broken event.                                                                         | Any merge redeploys the live app, and pages already open can then fail to submit results.      |
| D5  | Switch date       | When it is ready and a rehearsal has passed, between events. The organizer picks the moment and runs the deploy. | No deadline pressure: if it isn't ready, the next event runs on today's setup.                 |
| D6  | Joining an event  | A "Jogar" button in the header leads to `/jogar`, highlighted on the home page on event days.                    | Easy to find, and the home page stays focused on newcomers. The QR code still opens the event. |
| D7  | Official ranking  | The database, with a copy saved to git after each event.                                                         | No manual export. The backup matters because Neon's free plan keeps only 6 hours of history.   |
| D8  | Player accounts   | Later. Each person gets one permanent record now.                                                                | Avoids matching names and results by hand when accounts arrive.                                |
| D9  | Corrections       | The admin fixes the result and the ranking recalculates.                                                         | The ranking and the recorded results always agree.                                             |
| D10 | Test events       | A "counts for the season" switch on each event.                                                                  | Rehearsals can keep using the real setup.                                                      |
| D11 | Revamp theme      | Dark everywhere.                                                                                                 | One identity and one theme to design and test.                                                 |
| D12 | Revamp start      | 2 or 3 proposed directions, one picked before real pages change.                                                 | Cheap to reject, and it works without a designer.                                              |

## Risks

| Risk                                                                    | What we do about it                                                                                             |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| The merge disturbs a live event                                         | The code that runs events is unchanged. Rehearsal by January 10, decision on the 13th, no merges from the 14th. |
| A database outage takes down the public site                            | Through phase 3, public pages never read the database. In phase 4 they serve a cached copy.                     |
| The analytics script shares a domain with the admin session             | Keep PostHog off `/admin` and `/e`, and install it as a pinned package instead of loading it from their server. |
| Content changes in the old repo while pages are being ported            | The Astro repo stays the only place to edit until the freeze. The final copy happens in phase 3.                |
| Search ranking drops                                                    | Same URLs, same metadata, one canonical domain, permanent redirects.                                            |
| The site takes on stricter install rules (pnpm 12, minimum package age) | Adopt the matchmaker's rules as they are. Use its ESLint 9 setup; the site is on 10.                            |

## Not in this plan

New features, player accounts, a content editor, changes to the rules or the scoring, and any visual redesign.

## Next steps

1. Merge the login limit (matchmaker PR 20) and this plan.
2. Build the code for phase 3 on the matchmaker's `unify` branch, where phases 1 and 2 already are.
3. Follow the matchmaker's `docs/domain-switch.md`, the detailed checklist for the dates above.
