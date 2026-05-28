export interface MoveData {
  uci: string;
  san: string;
  explanation: string;
}

export interface OpeningData {
  eco: string;
  name: string;
  category: string;
  description: string;
  fen: string;
  moves: MoveData[];
}

export const OPENINGS_DATA: OpeningData[] = [
  // Open Games
  {
    eco: "C65",
    name: "Ruy Lopez",
    category: "Open Games",
    description: "The Ruy Lopez is one of the oldest and most analyzed openings, aiming to control the center and put pressure on Black's e5 pawn.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White takes control of the center and opens lines for the Queen and Bishop." },
      { uci: "e7e5", san: "e5", explanation: "Black mirrors White's move, fighting for the center." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops the Knight and immediately attacks the e5 pawn." },
      { uci: "b8c6", san: "Nc6", explanation: "Black develops a Knight and defends the e5 pawn." },
      { uci: "f1b5", san: "Bb5", explanation: "The defining move of the Ruy Lopez. White pressures the Knight that defends e5." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops the other Knight, counter-attacking the e4 pawn (Berlin Defense)." },
      { uci: "e1g1", san: "O-O", explanation: "White castles, securing the King and preparing to bring the Rook to the center." },
      { uci: "f6e4", san: "Nxe4", explanation: "Black takes the offered pawn on e4." },
      { uci: "d2d4", san: "d4", explanation: "White strikes in the center to open lines and exploit Black's uncastled King." },
      { uci: "e4d6", san: "Nd6", explanation: "Black retreats the Knight, attacking the Bishop on b5." },
      { uci: "b5c6", san: "Bxc6", explanation: "White captures the Knight on c6, damaging Black's pawn structure." },
      { uci: "d7c6", san: "dxc6", explanation: "Black recaptures, opening lines for the Queen and light-squared Bishop." },
      { uci: "d4e5", san: "dxe5", explanation: "White wins back the pawn and attacks the Knight on d6." },
      { uci: "d6f5", san: "Nf5", explanation: "Black moves the Knight to a safe and active square." },
      { uci: "d1d8", san: "Qxd8", explanation: "White forces a Queen trade, leading to an endgame where White has a slight structural advantage." }
    ]
  },
  {
    eco: "C50",
    name: "Italian Game",
    category: "Open Games",
    description: "The Italian Game focuses on rapid development and attacking the vulnerable f7 square.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White stakes a claim in the center." },
      { uci: "e7e5", san: "e5", explanation: "Black responds symmetrically." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops and attacks e5." },
      { uci: "b8c6", san: "Nc6", explanation: "Black defends." },
      { uci: "f1c4", san: "Bc4", explanation: "The Italian Bishop! It eyes the weak f7 pawn." },
      { uci: "f8c5", san: "Bc5", explanation: "The Giuoco Piano (Quiet Game). Black places the Bishop actively." },
      { uci: "c2c3", san: "c3", explanation: "White prepares to build a strong center with d2-d4." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops and attacks the e4 pawn." },
      { uci: "d2d3", san: "d3", explanation: "White opts for a solid setup (Giuoco Pianissimo) rather than the immediate d4 break." },
      { uci: "d7d6", san: "d6", explanation: "Black solidifies the center and opens the diagonal for the c8 Bishop." }
    ]
  },
  {
    eco: "C30",
    name: "King's Gambit",
    category: "Open Games",
    description: "An aggressive and romantic opening where White offers a pawn to deflect Black's central pawn and open lines for an attack.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White plays e4, fighting for the center." },
      { uci: "e7e5", san: "e5", explanation: "Black plays e5, establishing central presence." },
      { uci: "f2f4", san: "f4", explanation: "The King's Gambit! White offers the f-pawn to eliminate Black's e5 pawn." },
      { uci: "e5f4", san: "exf4", explanation: "Black accepts the gambit, gaining a pawn but giving up the center." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops the Knight and prevents Black from playing Qh4+." },
      { uci: "g7g5", san: "g5", explanation: "Black defends the gambit pawn and aims to attack." },
      { uci: "h2h4", san: "h4", explanation: "White immediately challenges Black's pawn structure." },
      { uci: "g5g4", san: "g4", explanation: "Black pushes the pawn, attacking the Knight." },
      { uci: "f3e5", san: "Ne5", explanation: "White jumps into the center, targeting f7 and g4." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops and prepares to challenge the center." }
    ]
  },
  {
    eco: "C42",
    name: "Petrov's Defense",
    category: "Open Games",
    description: "A solid and drawish opening where Black counter-attacks White's e4 pawn instead of defending e5.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White controls the center." },
      { uci: "e7e5", san: "e5", explanation: "Black replies symmetrically." },
      { uci: "g1f3", san: "Nf3", explanation: "White attacks e5." },
      { uci: "g8f6", san: "Nf6", explanation: "Petrov's Defense! Black counter-attacks e4 instead of defending e5." },
      { uci: "f3e5", san: "Nxe5", explanation: "White takes the pawn on e5." },
      { uci: "d7d6", san: "d6", explanation: "Black kicks the Knight away before capturing on e4." },
      { uci: "e5f3", san: "Nf3", explanation: "White retreats the Knight." },
      { uci: "f6e4", san: "Nxe4", explanation: "Black regains the pawn and centralizes the Knight." },
      { uci: "d2d4", san: "d4", explanation: "White establishes a strong center." },
      { uci: "d6d5", san: "d5", explanation: "Black secures the Knight on e4 and controls space." }
    ]
  },
  // Semi-Open Games
  {
    eco: "B90",
    name: "Sicilian Najdorf",
    category: "Semi-Open Games",
    description: "One of the most sharp, complex, and popular chess openings. Black prevents White from playing Bb5 or Ndb5.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White opens with the King's pawn." },
      { uci: "c7c5", san: "c5", explanation: "The Sicilian Defense. Black fights for the center asymmetrically." },
      { uci: "g1f3", san: "Nf3", explanation: "White prepares to open the center with d4." },
      { uci: "d7d6", san: "d6", explanation: "Black controls e5 and prepares to develop." },
      { uci: "d2d4", san: "d4", explanation: "White opens the center." },
      { uci: "c5d4", san: "cxd4", explanation: "Black trades the flank pawn for a central pawn." },
      { uci: "f3d4", san: "Nxd4", explanation: "White recaptures with the Knight." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops and attacks the e4 pawn." },
      { uci: "b1c3", san: "Nc3", explanation: "White defends the pawn and develops." },
      { uci: "a7a6", san: "a6", explanation: "The Najdorf variation! Controls b5 and prepares queenside expansion." },
      { uci: "c1e3", san: "Be3", explanation: "White plays the English Attack setup, aiming to castle queenside and attack on the kingside." },
      { uci: "e7e5", san: "e5", explanation: "Black strikes in the center, driving the Knight away." },
      { uci: "d4b3", san: "Nb3", explanation: "White retreats the Knight." },
      { uci: "f8e7", san: "Be7", explanation: "Black develops the Bishop and prepares to castle." },
      { uci: "f2f3", san: "f3", explanation: "White solidifies the center and prepares g4." }
    ]
  },
  {
    eco: "C00",
    name: "French Defense",
    category: "Semi-Open Games",
    description: "A solid opening where Black allows White a space advantage but creates a resilient, counter-attacking pawn structure.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White takes central control." },
      { uci: "e7e6", san: "e6", explanation: "The French Defense. Black prepares to challenge the center with d5." },
      { uci: "d2d4", san: "d4", explanation: "White claims the center with both pawns." },
      { uci: "d7d5", san: "d5", explanation: "Black strikes at the center, attacking e4." },
      { uci: "b1c3", san: "Nc3", explanation: "White develops a Knight and defends the e4 pawn." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops and adds pressure on e4." },
      { uci: "c1g5", san: "Bg5", explanation: "White pins the Knight to the Queen." },
      { uci: "f8e7", san: "Be7", explanation: "Black breaks the pin and prepares to castle." },
      { uci: "e4e5", san: "e5", explanation: "White closes the center, gaining space." },
      { uci: "f6d7", san: "Nfd7", explanation: "Black retreats the Knight, preparing to challenge the center with c5." }
    ]
  },
  {
    eco: "B10",
    name: "Caro-Kann Defense",
    category: "Semi-Open Games",
    description: "A very solid defense. Similar to the French, but the light-squared bishop is not blocked in by the e-pawn.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White begins with e4." },
      { uci: "c7c6", san: "c6", explanation: "The Caro-Kann! Prepares d5 to challenge the center." },
      { uci: "d2d4", san: "d4", explanation: "White grabs the center." },
      { uci: "d7d5", san: "d5", explanation: "Black strikes at e4." },
      { uci: "e4d5", san: "exd5", explanation: "The Exchange Variation. White simplifies the center." },
      { uci: "c6d5", san: "cxd5", explanation: "Black recaptures, maintaining a solid structure." },
      { uci: "f1d3", san: "Bd3", explanation: "White develops to an active square." },
      { uci: "b8c6", san: "Nc6", explanation: "Black develops and attacks d4." },
      { uci: "c2c3", san: "c3", explanation: "White solidifies the d4 pawn." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops the Kingside knight." }
    ]
  },
  {
    eco: "B01",
    name: "Scandinavian Defense",
    category: "Semi-Open Games",
    description: "An immediate challenge to the center. Black forces the action right from move one.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "e2e4", san: "e4", explanation: "White plays e4." },
      { uci: "d7d5", san: "d5", explanation: "The Scandinavian! Black challenges e4 directly." },
      { uci: "e4d5", san: "exd5", explanation: "White takes the pawn." },
      { uci: "d8d5", san: "Qxd5", explanation: "Black recaptures with the Queen." },
      { uci: "b1c3", san: "Nc3", explanation: "White develops with tempo, attacking the Queen." },
      { uci: "d5a5", san: "Qa5", explanation: "The main retreat square for the Queen." },
      { uci: "d2d4", san: "d4", explanation: "White takes control of the center." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops a knight." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops." },
      { uci: "c7c6", san: "c6", explanation: "Black provides a safe retreat for the Queen to c7 if needed." }
    ]
  },
  // Closed Games
  {
    eco: "D30",
    name: "Queen's Gambit Declined",
    category: "Closed Games",
    description: "One of the most classical and reliable responses to 1.d4. Black solidifies the center and develops smoothly.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "d2d4", san: "d4", explanation: "White plays the Queen's pawn opening." },
      { uci: "d7d5", san: "d5", explanation: "Black challenges the center." },
      { uci: "c2c4", san: "c4", explanation: "The Queen's Gambit! White offers a flank pawn for central control." },
      { uci: "e7e6", san: "e6", explanation: "The Queen's Gambit Declined. Black reinforces the center solidly." },
      { uci: "b1c3", san: "Nc3", explanation: "White develops a Knight and puts pressure on d5." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops and defends d5." },
      { uci: "c1g5", san: "Bg5", explanation: "White pins the Knight on f6." },
      { uci: "f8e7", san: "Be7", explanation: "Black breaks the pin and prepares to castle." },
      { uci: "e2e3", san: "e3", explanation: "White solidifies the center and opens the line for the light-squared bishop." },
      { uci: "e1g1", san: "O-O", explanation: "Black casts his King to safety." }
    ]
  },
  {
    eco: "E60",
    name: "King's Indian Defense",
    category: "Closed Games",
    description: "A hypermodern and aggressive defense against 1.d4 where Black allows White a big center to attack it later.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "d2d4", san: "d4", explanation: "White controls the center." },
      { uci: "g8f6", san: "Nf6", explanation: "Black prevents e4 and prepares to fianchetto." },
      { uci: "c2c4", san: "c4", explanation: "White grabs more central space." },
      { uci: "g7g6", san: "g6", explanation: "Black prepares to put the Bishop on g7." },
      { uci: "b1c3", san: "Nc3", explanation: "White develops." },
      { uci: "f8g7", san: "Bg7", explanation: "The King's Indian setup. The Bishop is powerful on the long diagonal." },
      { uci: "e2e4", san: "e4", explanation: "White establishes a massive pawn center." },
      { uci: "d7d6", san: "d6", explanation: "Black stops e5 and prepares to challenge the center." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops the kingside Knight." },
      { uci: "e1g1", san: "O-O", explanation: "Black tucks the King away safely." }
    ]
  },
  {
    eco: "E20",
    name: "Nimzo-Indian Defense",
    category: "Closed Games",
    description: "A hypermodern opening where Black prevents White from building a pawn center while rapidly developing.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "d2d4", san: "d4", explanation: "White opens with d4." },
      { uci: "g8f6", san: "Nf6", explanation: "Black stops e4." },
      { uci: "c2c4", san: "c4", explanation: "White takes space." },
      { uci: "e7e6", san: "e6", explanation: "Black prepares to develop the dark-squared bishop." },
      { uci: "b1c3", san: "Nc3", explanation: "White prepares e4." },
      { uci: "f8b4", san: "Bb4", explanation: "The Nimzo-Indian! Black pins the Knight, fighting for control of e4." },
      { uci: "e2e3", san: "e3", explanation: "The Rubinstein variation. White solidifies." },
      { uci: "e1g1", san: "O-O", explanation: "Black castles." },
      { uci: "f1d3", san: "Bd3", explanation: "White develops actively." },
      { uci: "d7d5", san: "d5", explanation: "Black challenges the center directly." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops the remaining Knight." },
      { uci: "c7c5", san: "c5", explanation: "Black attacks White's pawn structure from the flank." }
    ]
  },
  {
    eco: "E12",
    name: "Queen's Indian Defense",
    category: "Closed Games",
    description: "A solid sister-opening to the Nimzo-Indian, typically played when White avoids the Nimzo with 3.Nf3.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "d2d4", san: "d4", explanation: "White plays d4." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops." },
      { uci: "c2c4", san: "c4", explanation: "White expands." },
      { uci: "e7e6", san: "e6", explanation: "Black prepares to develop." },
      { uci: "g1f3", san: "Nf3", explanation: "White avoids the Nimzo-Indian (which would be 3.Nc3)." },
      { uci: "b7b6", san: "b6", explanation: "The Queen's Indian Defense! Black prepares to fianchetto the light-squared bishop." },
      { uci: "g2g3", san: "g3", explanation: "White opposes Black's plan by fianchettoing their own bishop." },
      { uci: "c8b7", san: "Bb7", explanation: "Black's bishop takes the long diagonal, controlling e4." },
      { uci: "f1g2", san: "Bg2", explanation: "White mirrors Black." },
      { uci: "f8e7", san: "Be7", explanation: "Black prepares to castle." }
    ]
  },
  // Flank Openings
  {
    eco: "A10",
    name: "English Opening",
    category: "Flank Openings",
    description: "White fights for the center from the flank, often leading to complex positional struggles.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "c2c4", san: "c4", explanation: "The English Opening. White controls d5 from the flank." },
      { uci: "e7e5", san: "e5", explanation: "Black claims the center, leading to a reversed Sicilian." },
      { uci: "b1c3", san: "Nc3", explanation: "White develops and controls d5." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops and attacks e5." },
      { uci: "b8c6", san: "Nc6", explanation: "Black defends the e5 pawn." },
      { uci: "g2g3", san: "g3", explanation: "White prepares to fianchetto the Bishop." },
      { uci: "d7d5", san: "d5", explanation: "Black strikes in the center." },
      { uci: "c4d5", san: "cxd5", explanation: "White captures." },
      { uci: "f6d5", san: "Nxd5", explanation: "Black recaptures." }
    ]
  },
  {
    eco: "A00",
    name: "King's Fianchetto",
    category: "Flank Openings",
    description: "Also known as the Hungarian Opening or Benko's Opening, White fianchettos immediately.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "g2g3", san: "g3", explanation: "White prepares to place the Bishop on g2." },
      { uci: "d7d5", san: "d5", explanation: "Black grabs the center since White didn't." },
      { uci: "f1g2", san: "Bg2", explanation: "White fianchettos the Bishop, eyeing the long diagonal." },
      { uci: "e7e5", san: "e5", explanation: "Black builds a broad pawn center." },
      { uci: "d2d3", san: "d3", explanation: "White plays solidly, preparing to challenge the center later." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops the Knight." },
      { uci: "g1f3", san: "Nf3", explanation: "White develops and attacks e5." },
      { uci: "f8d6", san: "Bd6", explanation: "Black defends the pawn and develops." },
      { uci: "e1g1", san: "O-O", explanation: "White castles." },
      { uci: "e8g8", san: "O-O", explanation: "Black castles." }
    ]
  },
  {
    eco: "D02",
    name: "London System",
    category: "Flank Openings",
    description: "A solid, universal system for White involving developing the dark-squared bishop to f4.",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    moves: [
      { uci: "d2d4", san: "d4", explanation: "White starts with the Queen's pawn." },
      { uci: "d7d5", san: "d5", explanation: "Black responds symmetrically." },
      { uci: "c1f4", san: "Bf4", explanation: "The London System! White develops the Bishop before playing e3." },
      { uci: "g8f6", san: "Nf6", explanation: "Black develops." },
      { uci: "e2e3", san: "e3", explanation: "White solidifies the d4 pawn and prepares to develop the Kingside." },
      { uci: "c7c5", san: "c5", explanation: "Black attacks White's center." },
      { uci: "c2c3", san: "c3", explanation: "White supports d4, keeping the structure solid." },
      { uci: "b8c6", san: "Nc6", explanation: "Black develops and pressures d4." },
      { uci: "b1d2", san: "Nd2", explanation: "White develops the Knight." },
      { uci: "e7e6", san: "e6", explanation: "Black solidifies their center and prepares to develop the dark-squared Bishop." },
      { uci: "g1f3", san: "Nf3", explanation: "White finishes minor piece development." },
      { uci: "f8d6", san: "Bd6", explanation: "Black challenges White's strong Bishop on f4." }
    ]
  }
];
