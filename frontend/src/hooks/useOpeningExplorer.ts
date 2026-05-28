import { useMemo, useRef } from 'react';
import { lookupOpening } from '../utils/openings';

export interface ExplorerMove {
  san: string;
  uci: string;
  white: number;
  draws: number;
  black: number;
}

export interface ExplorerData {
  openingName: string;
  openingEco: string | null;
  moves: ExplorerMove[];
  isLoading: boolean;
  outOfBook: boolean;
  lastKnownOpening: string;
}

export function winRate(m: ExplorerMove) {
  const total = m.white + m.draws + m.black;
  return total > 0 ? Math.round((m.white / total) * 100) : 0;
}

/**
 * Fully offline opening identification using the bundled Lichess ECO database (3,700+ entries).
 * No external API calls — instant, reliable, works for any position in or out of theory.
 */
export function useOpeningExplorer(sanHistory: string[]): ExplorerData {
  // Persist the last known opening/eco across renders so "out of book" panel
  // can show the last identified opening even after leaving theory
  const lastKnownRef = useRef<{ name: string; eco: string | null }>({
    name: 'Starting Position',
    eco: null,
  });

  return useMemo(() => {
    if (sanHistory.length === 0) {
      lastKnownRef.current = { name: 'Starting Position', eco: null };
      return {
        openingName: 'Starting Position',
        openingEco: null,
        moves: [],
        isLoading: false,
        outOfBook: false,
        lastKnownOpening: 'Starting Position',
      };
    }

    // Try exact lookup for current position
    const lookup = lookupOpening(sanHistory);

    if (lookup) {
      // Position is in the ECO database
      lastKnownRef.current = { name: lookup.name, eco: lookup.eco };
      return {
        openingName: lookup.name,
        openingEco: lookup.eco,
        moves: [],
        isLoading: false,
        outOfBook: false,
        lastKnownOpening: lookup.name,
      };
    }

    // Position is out of book — walk backwards to find the deepest known position
    for (let i = sanHistory.length - 1; i >= 1; i--) {
      const partial = lookupOpening(sanHistory.slice(0, i));
      if (partial) {
        lastKnownRef.current = { name: partial.name, eco: partial.eco };
        break;
      }
    }

    return {
      openingName: 'Custom Game',
      openingEco: null,
      moves: [],
      isLoading: false,
      outOfBook: true,
      lastKnownOpening: lastKnownRef.current.name,
    };
  }, [sanHistory.join(',')]);
}
