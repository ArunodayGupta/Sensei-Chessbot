import { Chess } from 'chess.js';

export const getCapturedPieces = (chess: Chess) => {
  const initialCounts: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const currentCounts: Record<string, { w: number, b: number }> = {
    p: { w: 0, b: 0 }, n: { w: 0, b: 0 }, b: { w: 0, b: 0 }, r: { w: 0, b: 0 }, q: { w: 0, b: 0 }
  };
  
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && currentCounts[p.type]) {
        currentCounts[p.type][p.color]++;
      }
    }
  }

  const capturedWhite: string[] = [];
  const capturedBlack: string[] = [];

  for (const [type, count] of Object.entries(initialCounts)) {
    const wMissing = count - currentCounts[type].w;
    const bMissing = count - currentCounts[type].b;
    for (let i = 0; i < wMissing; i++) capturedWhite.push(type);
    for (let i = 0; i < bMissing; i++) capturedBlack.push(type);
  }

  return { capturedWhite, capturedBlack };
};

const pieceValue = (p: string) => {
  switch(p) {
    case 'q': return 9;
    case 'r': return 5;
    case 'b': return 3;
    case 'n': return 3;
    case 'p': return 1;
    default: return 0;
  }
};

export const sortCaptured = (pieces: string[]) => {
  return [...pieces].sort((a, b) => pieceValue(b) - pieceValue(a));
};

export const pieceSymbolToComponent = (piece: string) => {
  const map: Record<string, string> = {
    'p': '♟', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛'
  };
  return map[piece] || '';
};
