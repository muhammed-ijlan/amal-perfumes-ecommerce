import type { FragranceNotes } from "@/types/catalog";

/**
 * Parsers for this store's `custom.*` product metafields — real merchant
 * content (not app-side static data), entered as semi-structured multi-line
 * text rather than separate fields per tier/spec. Data entry is inconsistent
 * across products (e.g. "Top note :" vs "Top Notes:", "Middle Note" instead
 * of "Heart Notes", no space after commas) — these parsers are deliberately
 * loose to cope with that.
 */

const NOTE_LINE = /^(top|middle|heart|base)\s*notes?\s*:\s*(.+)$/i;
const TIER_ALIASES: Record<string, keyof FragranceNotes> = {
  top: "top",
  middle: "heart",
  heart: "heart",
  base: "base",
};

/** "Top Notes: Bergamot, Cinnamon\nMiddle Note : Turberose,Orange Blossom\n..." → pyramid. */
export function parseFragranceNotes(raw: string | undefined): FragranceNotes | undefined {
  if (!raw) return undefined;
  const notes: FragranceNotes = {};

  for (const line of raw.split("\n")) {
    const match = line.match(NOTE_LINE);
    if (!match) continue;
    const tier = TIER_ALIASES[match[1]!.toLowerCase()];
    const items = match[2]!
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tier && items.length) notes[tier] = [...(notes[tier] ?? []), ...items];
  }

  return notes.top || notes.heart || notes.base ? notes : undefined;
}

/** "Fragrance Type: Eau de Parfum\nConcentration: High\n..." → spec table, insertion order preserved. */
export function parseFragranceProfile(raw: string | undefined): Record<string, string> | undefined {
  if (!raw) return undefined;
  const specs: Record<string, string> = {};

  for (const line of raw.split("\n")) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim();
    if (key && value) specs[key] = value;
  }

  return Object.keys(specs).length ? specs : undefined;
}

/** "Line one\nLine two" → string[]; a single line stays a plain string
 *  (matches the app's `whenToWear: string | string[]` — both forms occur
 *  in real data depending on how the merchant entered it). */
export function parseWhenToWear(raw: string | undefined): string | string[] | undefined {
  if (!raw) return undefined;
  const lines = raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (lines.length === 0) return undefined;
  return lines.length === 1 ? lines[0] : lines;
}
