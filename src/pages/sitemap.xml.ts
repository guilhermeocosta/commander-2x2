import type { APIRoute } from "astro";
import { banlistData, championsData, decksData, eventsData, leaderboardData } from "../data";
import { getPastSeasons } from "../schemas/leaderboard";

// Every .astro page becomes a sitemap entry automatically. Pages backed by a
// data file also get its `updatedAt` as `lastmod`.
const lastmod: Record<string, string> = {
  "/banlist": banlistData.updatedAt,
  "/eventos": eventsData.updatedAt,
  "/hall-da-fama": leaderboardData.updatedAt,
  "/campeoes": championsData.updatedAt,
  "/decks": decksData.updatedAt,
};

// The glob covers the top-level pages; past seasons are generated from the ranking data.
const pastSeasonRoutes = getPastSeasons(leaderboardData).map((s) => `/hall-da-fama/${s.id}`);
// They show the ranking and the champions: the later of the two dates.
const pastSeasonLastmod = [leaderboardData.updatedAt, championsData.updatedAt].sort().at(-1)!;
for (const route of pastSeasonRoutes) lastmod[route] = pastSeasonLastmod;

const routes = Object.keys(import.meta.glob("./*.astro"))
  .map((file) => file.replace(/^\.\//, "/").replace(/\.astro$/, ""))
  .filter((route) => route !== "/404")
  .map((route) => (route === "/index" ? "/" : route))
  .concat(pastSeasonRoutes)
  .sort();

export const GET: APIRoute = ({ site }) => {
  const urls = routes.map((route) =>
    [
      "  <url>",
      `    <loc>${new URL(route, site).href}</loc>`,
      ...(lastmod[route] ? [`    <lastmod>${lastmod[route]}</lastmod>`] : []),
      "  </url>",
    ].join("\n")
  );

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`);
};
