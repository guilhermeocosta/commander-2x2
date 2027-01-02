# CONTEXT.md: ubiquitous language

This is the shared vocabulary of Commander 2x2: the words players use, the pt-BR words on the site, and the names in the code. When you name something in code, use the **In code** column. When you write UI copy, use the **Term (pt-BR)** column.

The source of truth for the format rules is [`src/content/regras/index.md`](src/content/regras/index.md). This file only summarizes them.

## Watch out: "partner" means two things

- **Partner (the keyword)** is a Magic ability that lets two legendary creatures share the command zone. Wherever the banlist, the FAQ or the code says "Partner", it means the keyword.
- **Your teammate** is your **dupla** (or _aliado_, ally). Never call a teammate a "partner" in code or copy; use `teammate`/`team` in English identifiers and _dupla_ in pt-BR.

## The format

Commander 2x2 is regular Commander (EDH) played two-versus-two, with teams re-drawn every round.

| Term (pt-BR)       | English          | In code | Meaning                                                                                                                                          |
| ------------------ | ---------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Commander 2x2      | —                | —       | The format itself. Inspired by the Bazar de Bagdá format of the same name, with changes to make it more accessible.                              |
| Dupla              | Team             | —       | Two players on the same side **for one round**. Teams are not fixed across a tournament.                                                         |
| Aliado             | Ally / teammate  | —       | Your teammate. Effects that target "opponents" don't affect them. Effects that say "you" don't cover them.                                       |
| Oponente           | Opponent         | —       | Each player on the other team is a separate opponent, so "each opponent" effects hit both.                                                       |
| Mesa               | Table / pod      | —       | Four players, two teams, teammates in opposite corners. Turn order is **A1 – B1 – A2 – B2**.                                                     |
| Rodada             | Round            | —       | One game. Teams are drawn by pairing the first-listed player of table 1 with the first-listed player of table 2, and so on.                      |
| Bye / mesa 1×1     | Bye / 1v1 table  | —       | When the player count isn't a multiple of 4: one table may play 1v1 (20 life, best of 3) and/or one player gets a bye.                           |
| Vida compartilhada | Shared life      | —       | The team's life total, starting at **40**. Each player takes damage individually, but it comes off the shared total.                             |
| Dano de comandante | Commander damage | —       | Lethal at **25**, counting the combined damage of all of the team's commanders.                                                                  |
| Veneno / infect    | Poison counters  | —       | A player loses at **10** poison counters, or the team loses when its players have **15** combined.                                               |
| Mulligan           | Mulligan         | —       | Standard **London Mulligan** with **no free mulligan**.                                                                                          |
| Comunicação        | Communication    | —       | Teammates may only communicate **publicly**. Private communication is forbidden. Resources (mana, hand, permanents, graveyard) are never shared. |
| Vitória / derrota  | Win / loss       | —       | The team loses at 0 shared life. Any individual win or loss condition (empty library, "you win the game") applies to the whole team.             |
| Proxy              | Proxy            | —       | Not allowed. Only official, tournament-legal cards.                                                                                              |

## Events

| Term (pt-BR)        | English         | In code                     | Meaning                                                                                                                                 |
| ------------------- | --------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Evento / torneio    | Event           | `events[]` in `events.json` | One tournament: `title`, `date`, `time`, `location`, `format`, `entryFee`, `description`.                                               |
| Regular             | Regular event   | `title`                     | A tournament with player-built decks ("Regular Commander 2x2").                                                                         |
| Pre-Cons            | Precon event    | `title`                     | A tournament played with preconstructed decks ("Commander 2x2 - Pre-Cons").                                                             |
| Formato (do evento) | Event structure | `format`                    | How the event runs, e.g. "3 rodadas fixas" (3 fixed rounds). **Not** the game format.                                                   |
| Local               | Venue           | `location`                  | Store and city, e.g. "Medieval Cards - São Paulo".                                                                                      |
| Inscrição           | Entry fee       | `entryFee`                  | A display string, e.g. "R$ 30,00".                                                                                                      |
| Próximos / Passados | Upcoming / Past | `splitEvents()`             | Split by comparing `date` with **today in São Paulo** at build time. The event day counts as upcoming. Updates only on the next deploy. |

## Decks

Decks come from `src/data/decks.json` and are validated by `DeckSchema` in [`src/schemas/deck.ts`](src/schemas/deck.ts).

| Term (pt-BR)      | English        | In code                | Meaning                                                                                                                     |
| ----------------- | -------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Deck / decklist   | Deck           | `Deck`                 | A list that did well at an event. **Only decks with at least two wins are published.**                                      |
| Comandante        | Commander      | `commanders: string[]` | The card name(s) in the command zone. An array because of pairs (Partner with, Background, etc.).                           |
| Identidade de cor | Color identity | `colors: Colors[]`     | `W` white, `U` blue, `B` black, `R` red, `G` green, `C` colorless.                                                          |
| Campanha          | Record         | `record`               | `"wins-losses-draws"`, e.g. `"2-1-0"`. Events have 3 rounds, so `"3-0-0"` is undefeated.                                    |
| Plataforma        | Platform       | `platform`             | Where the list is hosted. Currently always `archidekt`.                                                                     |
| Evento (do deck)  | Event label    | `event`                | `"YYYY-MM-DD — <Venue>"`, e.g. `"2026-08-15 — medieval"`.                                                                   |
| —                 | Deck id        | `id`                   | Unique kebab-case: `evt-YYYY-MM-DD-<player>-<deck>`.                                                                        |
| Imagem            | Card image     | `image_url?: string[]` | Scryfall image URL(s) (`cards.scryfall.io/normal/...`). Decks with an image appear in the home page showcase, newest first. |

## Banlist

Banlist data lives in `src/data/banlist.json` and is rendered by `src/pages/banlist.astro`.

| Term (pt-BR)           | English             | In code                         | Meaning                                                                                                                                                        |
| ---------------------- | ------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fontes                 | Sources             | `sources[]`                     | The lists the format inherits: the official Commander banlist, the Reserved List, Game Changers, generic Partner, plus the format's own list (`#2x2-banlist`). |
| Game Changers          | Game Changers       | —                               | Wizards of the Coast's official list of high-impact Commander cards. All of them are banned here.                                                              |
| Reserved List          | Reserved List       | —                               | Wizards' no-reprint list. Banned here to keep the format accessible.                                                                                           |
| Partner genérico       | Generic Partner     | —                               | Plain "Partner" is banned from the command zone. "Partner with", "Friends forever", "Doctor's companion" and "Choose a Background" are allowed.                |
| Lista própria          | Format banlist      | `entries[]`                     | Cards banned specifically by Commander 2x2.                                                                                                                    |
| Banido                 | Banned              | `status: "banned"`              | The card can't be in the deck at all.                                                                                                                          |
| Banido como comandante | Banned as commander | `status: "banned-as-commander"` | The card can be in the 99 but not in the command zone.                                                                                                         |
| Watchlist              | Watchlist           | `watchlist[]` (with `reason`)   | Cards being monitored for a possible future ban.                                                                                                               |
| Data de vigência       | Effective date      | `effectiveDate`                 | When a ban or watchlist entry took effect.                                                                                                                     |

## Ranking (Hall da Fama)

Ranking data lives in `src/data/leaderboard.json`, one entry per season. The logic is in [`src/schemas/leaderboard.ts`](src/schemas/leaderboard.ts). Why seasons are stored this way: [ADR 0004](docs/adr/0004-semester-seasons-for-the-hall-da-fama.md).

| Term (pt-BR)               | English            | In code                                       | Meaning                                                                                                                                                                                                                                                                 |
| -------------------------- | ------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hall da Fama               | Hall of Fame       | `/hall-da-fama`, `LeaderboardData`            | The ranking of the current season.                                                                                                                                                                                                                                      |
| Temporada                  | Season             | `seasons[]` (`Season`), `currentSeason`       | From 2027, a semester: January to June (`2027-1`) or July to December (`2027-2`), 6 events each. 2026 was one annual season (`2026`). The ranking starts from zero each season. There is no annual title.                                                               |
| Semestre                   | Semester           | `Season.id` ending in `-1` / `-2`             | A season from 2027 on.                                                                                                                                                                                                                                                  |
| Jogador                    | Player             | `Player` (`id`, `name`, `avatar`)             | `id` is kebab-case (`guilherme-costa`), unique within a season. `avatar` is a URL or `null`.                                                                                                                                                                            |
| Participação               | Attendance         | `stats.eventsAttended`                        | **+1 point** per event attended.                                                                                                                                                                                                                                        |
| Vitória / Empate / Derrota | Win / Draw / Loss  | `stats.wins` / `draws` / `losses`             | Counted **per round actually played**, not per event. Rounds missed by joining late are not losses. **+3** per win, **+1** per draw, 0 per loss.                                                                                                                        |
| Pontuação                  | Score              | `calculateScore()`                            | `eventsAttended × 1 + wins × 3 + draws × 1`.                                                                                                                                                                                                                            |
| Desempate                  | Tie-breakers       | `rankPlayers()`, `tiebreakRoll`               | Score, then events attended, then win rate (wins ÷ matches), then a dice roll stored in `tiebreakRoll` (all descending). The site only publishes the first three. Players still tied share the same rank.                                                               |
| Classificados / Top 4      | Qualified players  | first 4 of `rankPlayers()`                    | The ranking only decides who qualifies for the season final. A qualifier who is absent is replaced by the next player present in the ranking.                                                                                                                           |
| Final                      | Final              | event with `hallFinal: true` in `events.json` | At the last event of the season (June and December), right after its 3 rounds, which still score. 3 matches covering every team pairing of the Top 4.                                                                                                                   |
| Campeões                   | Champions          | `champions` in `champions.json`               | The two players with most wins in the final; ties in wins go by ranking. The final has no 1st to 4th placing. Not the ranking leader.                                                                                                                                   |
| Pote                       | Prize pool         | `potPerEntry`, `calculatePot()`, `POT_SHARES` | R$ 5 of each entry fee, turned into prizes at the final: store credit or items bought as prizes. Derived: entries (sum of `eventsAttended`) × `potPerEntry`. Split 25% to each champion, 10% to each of the other two finalists, 30% to the goal prizes and the raffle. |
| Meta                       | Participation goal | `goalEvents`                                  | Attending **4 of the 6 events** in the semester earns a guaranteed prize, whatever the results, paid from the 30%. Finalists get it too.                                                                                                                                |
| Sorteio                    | Raffle             | —                                             | At the final, players outside the Top 4 who didn't reach the goal get 1 ticket per event attended (the attendance point); wins and draws add none. The prize is what's left of the 30%. Only players present can win; otherwise it's drawn again.                       |
| Hall permanente            | Champions record   | `/campeoes`, `champions.json` (`Edition`)     | Per closed season: the champions, the other finalists, everyone's commanders, and who reached the goal.                                                                                                                                                                 |
| Pódio                      | Podium             | `LeaderboardPodium.astro`                     | Ranks 1–4, shown with Magic rarity icons: Mythic, Rare, Uncommon, Common.                                                                                                                                                                                               |

## Site content

| Term (pt-BR)         | English | In code                                                                               | Meaning                                                                                         |
| -------------------- | ------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Regras               | Rules   | `src/content/regras/index.md`                                                         | The full format rules, rendered on `/regras`.                                                   |
| Perguntas frequentes | FAQ     | `faqItems` in `src/pages/faq.astro`, `hallFaqItems` in `src/pages/hall-da-fama.astro` | Question and answer pairs, hardcoded in the page. Hall da Fama questions live on the Hall page. |

### Routes

| Route                       | Nav label            | Page                                    |
| --------------------------- | -------------------- | --------------------------------------- |
| `/`                         | —                    | `src/pages/index.astro`                 |
| `/regras`                   | Regras               | `src/pages/regras.astro`                |
| `/banlist`                  | Banlist              | `src/pages/banlist.astro`               |
| `/faq`                      | Perguntas frequentes | `src/pages/faq.astro`                   |
| `/eventos`                  | Eventos              | `src/pages/eventos.astro`               |
| `/hall-da-fama`             | Hall da Fama         | `src/pages/hall-da-fama.astro`          |
| `/campeoes`                 | Campeões             | `src/pages/campeoes.astro`              |
| `/hall-da-fama/<temporada>` | Ranking final        | `src/pages/hall-da-fama/[season].astro` |
| `/decks`                    | Decks                | `src/pages/decks.astro`                 |

The navigation is defined in [`src/config/navigation.ts`](src/config/navigation.ts).
