import { Chess } from 'chess.js';

export const evaluateMaterial = (chess: Chess) => {
  const board = chess.board();
  let whiteMaterial = 0;
  let blackMaterial = 0;

  const values: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === 'w') whiteMaterial += values[piece.type];
        else blackMaterial += values[piece.type];
      }
    }
  }

  // Return value between -39 and +39 roughly
  return whiteMaterial - blackMaterial;
};
