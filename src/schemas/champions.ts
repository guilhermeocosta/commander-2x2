import { z } from "astro/zod";
import { IsoDate, uniqueBy } from "./common";

export const FinalistSchema = z.object({
  name: z.string(),
  // The commander(s) the player used in the final.
  commanders: z.array(z.string()).min(1),
});

// One closed season of the Hall da Fama, recorded after its final. The final has no 1st to 4th
// placing: it crowns two champions, and the other finalists are listed without an order.
export const EditionSchema = z
  .object({
    // The season id in leaderboard.json, e.g. "2026" or "2027-1".
    season: z.string(),
    name: z.string(),
    finalDate: IsoDate,
    champions: z.array(FinalistSchema).length(2),
    // The rest of the Top 4 who played the final.
    otherFinalists: z.array(FinalistSchema).max(2).default([]),
    // Players who reached the season's participation goal (meta). Empty for seasons without one.
    goalReached: z.array(z.string()).default([]),
  })
  .refine(
    (edition) => {
      const names = [...edition.champions, ...edition.otherFinalists].map((f) => f.name);
      return new Set(names).size === names.length;
    },
    { message: "A finalist is listed twice", path: ["otherFinalists"] }
  );

export const ChampionsDataSchema = z.object({
  updatedAt: IsoDate,
  editions: z.array(EditionSchema).superRefine(uniqueBy("season")),
});

export type Finalist = z.infer<typeof FinalistSchema>;
export type Edition = z.infer<typeof EditionSchema>;
export type ChampionsData = z.infer<typeof ChampionsDataSchema>;
