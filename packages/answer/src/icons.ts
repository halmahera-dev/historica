import { z } from "zod";

/** Curated historical icon identifiers backed by named Hugeicons exports on the web client. */
export const historicalIconIds = [
  "sword",
  "shield",
  "helmet",
  "crown",
  "flag",
  "fortress",
  "castle",
  "bomb",
  "axe",
  "ship",
  "sailboat",
  "anchor",
  "compass",
  "footprints",
  "horse",
  "train",
  "airplane",
  "rocket",
  "pyramid",
  "temple",
  "colosseum",
  "church",
  "mosque",
  "lighthouse",
  "bridge",
  "monument",
  "mountain",
  "city",
  "globe",
  "factory",
  "quill",
  "scroll",
  "book",
  "library",
  "contract",
  "certificate",
  "stamp",
  "coins",
  "scale",
  "telescope",
  "flask",
  "wheat",
  "campfire",
  "flame",
  "hourglass",
  "skull",
  "archive",
  "medal",
] as const;

/** Zod schema validating one curated historical icon id. */
export const historicalIconSchema = z.enum(historicalIconIds);

/** Identifier for a curated historical icon. */
export type HistoricalIconId = (typeof historicalIconIds)[number];
