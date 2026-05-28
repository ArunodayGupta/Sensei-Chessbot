// Quick test to verify en passant in chess.js 1.4.0
const { Chess } = require('chess.js');

// Test 1: Simple en passant
const c1 = new Chess();
c1.move('e4');
c1.move('d5');
c1.move('e5');
c1.move('f5'); // double push adjacent to e5
console.log('--- Test 1: After 1.e4 d5 2.e5 f5 ---');
console.log('FEN:', c1.fen());
const moves1 = c1.moves({ square: 'e5', verbose: true });
console.log('Moves from e5:', moves1.map(m => m.san + ' (to:' + m.to + ' flags:' + m.flags + ')'));

// Test 2: En passant via load
const c2 = new Chess();
// FEN with en passant square f6
c2.load('rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3');
console.log('\n--- Test 2: FEN load with ep square f6 ---');
console.log('FEN:', c2.fen());
const moves2 = c2.moves({ square: 'e5', verbose: true });
console.log('Moves from e5:', moves2.map(m => m.san + ' (to:' + m.to + ' flags:' + m.flags + ')'));

// Test 3: Replay via UCI-style from/to
const c3 = new Chess();
const uciMoves = ['e2e4', 'd7d5', 'e4e5', 'f7f5'];
for (const uci of uciMoves) {
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  c3.move({ from, to });
}
console.log('\n--- Test 3: Replay via {from, to} objects ---');
console.log('FEN:', c3.fen());
const moves3 = c3.moves({ square: 'e5', verbose: true });
console.log('Moves from e5:', moves3.map(m => m.san + ' (to:' + m.to + ' flags:' + m.flags + ')'));
