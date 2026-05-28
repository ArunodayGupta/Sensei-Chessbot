import ecoDb from './ecoDb.json';

type EcoEntry = { eco: string; name: string };
const db = ecoDb as Record<string, EcoEntry>;

/**
 * Finds the opening name + ECO code for a given move history.
 * Uses the full Lichess ECO database (3,700+ openings) bundled locally.
 * Longest-match wins so the most specific variation is always returned.
 */
export function getOpeningName(history: string[]): string {
  const result = lookupOpening(history);
  return result?.name ?? 'Custom Game';
}

export function lookupOpening(history: string[]): EcoEntry | null {
  if (history.length === 0) return null;

  // The database keys are space-separated SAN moves without move numbers
  // e.g. "e4 e5 Nf3 Nc6 Bb5"
  const movesStr = history.join(' ');

  let best: EcoEntry | null = null;
  let bestLen = 0;

  for (const [key, val] of Object.entries(db)) {
    if (movesStr.startsWith(key) && key.length > bestLen) {
      // Ensure we're matching on a word boundary (not mid-move)
      const nextChar = movesStr[key.length];
      if (nextChar === undefined || nextChar === ' ') {
        best = val;
        bestLen = key.length;
      }
    }
  }

  return best;
}
