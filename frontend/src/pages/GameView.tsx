import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Chessboard } from 'react-chessboard';
import { Chess, type Move, type Square } from 'chess.js';
import { BrainCircuit, Home as HomeIcon, RotateCcw, ChevronLeft, ChevronRight, Flag, Handshake } from 'lucide-react';
import { getGame, makeMove, createGame, endGame } from '../services/api';
import { useGameWebSocket } from '../hooks/useGameWebSocket';
import { useChessClock } from '../hooks/useChessClock';
import { useSettings } from '../context/SettingsContext';
import { playMoveSound, playCaptureSound, playCheckSound, playGameEndSound } from '../utils/sounds';
import { getCapturedPieces, sortCaptured, pieceSymbolToComponent } from '../utils/chessLogic';
import { evaluateMaterial } from '../utils/evaluation';
import { useOpeningExplorer } from '../hooks/useOpeningExplorer';
import OpeningExplorer from '../components/OpeningExplorer';

const getThemeStyles = (theme: string) => {
  switch (theme) {
    case 'green': return { customDarkSquareStyle: { backgroundColor: '#769656' }, customLightSquareStyle: { backgroundColor: '#eeeed2' } };
    case 'wood': return { customDarkSquareStyle: { backgroundColor: '#b58863' }, customLightSquareStyle: { backgroundColor: '#f0d9b5' } };
    case 'blue': return { customDarkSquareStyle: { backgroundColor: '#8ca2ad' }, customLightSquareStyle: { backgroundColor: '#dee3e6' } };
    case 'dark': default: return { customDarkSquareStyle: { backgroundColor: '#475569' }, customLightSquareStyle: { backgroundColor: '#cbd5e1' } };
  }
};

const getMinutesForTimeControl = (tc: string) => {
  if (tc === 'bullet') return 1;
  if (tc === 'blitz') return 5;
  if (tc === 'rapid') return 10;
  return 5;
};

const GameView = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { theme, pieceSet, zenMode, autoPromote, soundOn, difficulty, timeControl } = useSettings();

  const [chess] = useState(new Chess());
  const [fen, setFen] = useState(chess.fen());
  const [gameStatus, setGameStatus] = useState<string>('active');
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [boardOrientation, setBoardOrientation] = useState<'white' | 'black'>('white');
  const [materialEval, setMaterialEval] = useState(0);
  const [analysisIndex, setAnalysisIndex] = useState<number>(-1);
  const [moveFrom, setMoveFrom] = useState<string | null>(null);
  const [optionSquares, setOptionSquares] = useState<Record<string, any>>({});
  const [lastMoveSquares, setLastMoveSquares] = useState<Record<string, any>>({});
  const [checkSquare, setCheckSquare] = useState<Record<string, any>>({});
  // Pending promotion: stores { from, to } until user picks a piece
  const [pendingPromotion, setPendingPromotion] = useState<{ from: string; to: string } | null>(null);

  const { gameData, isConnected } = useGameWebSocket(gameId);

  const handleGameEnd = (status: string) => {
    setGameStatus(status);
    if (soundOn) playGameEndSound();
  };

  const handleTimeout = (color: 'w' | 'b', wt: number, bt: number) => {
    if (gameStatus === 'active') {
      const winner = color === 'w' ? 'black_won' : 'white_won';
      handleGameEnd(winner);
      // Persist final clock state to backend so refresh restores the ended game
      if (gameId) {
        endGame(gameId, winner, wt, bt).catch(() => {});
      }
    }
  };

  const { whiteTime, blackTime, formatTime, restoreClocks } = useChessClock(
    getMinutesForTimeControl(timeControl),
    gameStatus === 'active',
    chess.turn(),
    handleTimeout
  );

  const updateHighlights = () => {
    const history = chess.history({ verbose: true });
    const lastMoveHighlight: Record<string, any> = {};
    if (history.length > 0) {
      const last = history[history.length - 1];
      lastMoveHighlight[last.from] = { backgroundColor: 'rgba(255, 255, 0, 0.4)' };
      lastMoveHighlight[last.to] = { backgroundColor: 'rgba(255, 255, 0, 0.4)' };
    }
    setLastMoveSquares(lastMoveHighlight);

    const checkHighlight: Record<string, any> = {};
    if (chess.inCheck()) {
      const turn = chess.turn();
      const board = chess.board();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (p && p.type === 'k' && p.color === turn) {
            checkHighlight[p.square] = {
              background: 'radial-gradient(circle, rgba(255,0,0,0.8) 0%, rgba(255,0,0,0) 80%)',
              borderRadius: '50%'
            };
          }
        }
      }
    }
    setCheckSquare(checkHighlight);
  };

  const syncStateAfterMove = (move: Move | null) => {
    setFen(chess.fen());
    updateHighlights();
    setMaterialEval(evaluateMaterial(chess));

    if (soundOn && move) {
      if (move.captured) playCaptureSound();
      else if (chess.inCheck()) playCheckSound();
      else playMoveSound();
    }

    if (chess.isCheckmate()) {
      handleGameEnd(chess.turn() === 'w' ? 'black_won' : 'white_won');
    } else if (chess.isDraw() || chess.isStalemate()) {
      handleGameEnd('draw');
    } else {
      setIsBotThinking(chess.turn() === 'b' && gameStatus === 'active');
    }
  };

  useEffect(() => {
    if (!gameId) return;
    const fetchGame = async () => {
      try {
        const data = await getGame(gameId);

        // Replay the full move list instead of just loading the FEN.
        // This restores chess.history() AND preserves en-passant state.
        chess.reset();
        if (data.moves) {
          const uciMoves: string[] = data.moves.split(',').filter(Boolean);
          for (const uci of uciMoves) {
            const from = uci.slice(0, 2);
            const to = uci.slice(2, 4);
            const promotion = uci.length > 4 ? uci[4] : undefined;
            chess.move({ from, to, promotion });
          }
        } else {
          // Fallback for games created before the migration
          chess.load(data.fen);
        }

        setGameStatus(data.status);

        // Restore clock times from backend
        const defaultSecs = getMinutesForTimeControl(timeControl) * 60;
        restoreClocks(
          data.white_time ?? defaultSecs,
          data.black_time ?? defaultSecs
        );

        syncStateAfterMove(null);
      } catch (err) {
        setErrorMsg('Failed to load game');
      }
    };
    fetchGame();
  }, [gameId]);

  useEffect(() => {
    if (gameData) {
      if (gameData.fen !== chess.fen()) {
        // The backend sent a new position (bot moved).
        // Try to find which legal move produces the new FEN.
        let moveFound = false;
        try {
          const moves = chess.moves({ verbose: true });
          for (const move of moves) {
            const tempChess = new Chess(chess.fen());
            tempChess.move(move);
            // Compare piece placement + turn + castling + en-passant
            if (tempChess.fen().split(' ').slice(0, 4).join(' ') === gameData.fen.split(' ').slice(0, 4).join(' ')) {
              chess.move(move);
              moveFound = true;
              break;
            }
          }
        } catch (e) {
          console.error(e);
        }
        if (!moveFound) {
          // If matching failed, replay the full move list from backend
          // so we keep correct history and en-passant state.
          if (gameData.moves) {
            chess.reset();
            const uciMoves: string[] = gameData.moves.split(',').filter(Boolean);
            for (const uci of uciMoves) {
              const from = uci.slice(0, 2);
              const to = uci.slice(2, 4);
              const promotion = uci.length > 4 ? uci[4] : undefined;
              chess.move({ from, to, promotion });
            }
          } else {
            chess.load(gameData.fen);
          }
        }
        setGameStatus(gameData.status);
        const history = chess.history({ verbose: true });
        syncStateAfterMove(history.length > 0 ? history[history.length - 1] : null);
      }
    }
  }, [gameData]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus === 'active') return;
      if (e.key === 'ArrowLeft') {
        setAnalysisIndex(prev => Math.max(-1, prev === -1 ? chess.history().length - 2 : prev - 1));
      } else if (e.key === 'ArrowRight') {
        setAnalysisIndex(prev => prev === -1 ? -1 : Math.min(chess.history().length - 1, prev + 1));
      } else if (e.key === 'f') {
        setBoardOrientation(b => b === 'white' ? 'black' : 'white');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStatus, chess]);

  const executeMove = (moveObj: any) => {
    if (gameStatus !== 'active' || isBotThinking || analysisIndex !== -1) return false;
    try {
      const move = chess.move(moveObj);
      if (!move) return false;
      setMoveFrom(null);
      setOptionSquares({});
      syncStateAfterMove(move);
      setIsBotThinking(true);
      setErrorMsg('');
      if (gameId) {
        const uci = move.lan || move.from + move.to + (move.promotion || '');
        makeMove(gameId, uci, whiteTime, blackTime).catch(() => {
          setErrorMsg('Failed to submit move. Reverting.');
          chess.undo();
          syncStateAfterMove(null);
          setIsBotThinking(false);
        });
      }
      return true;
    } catch {
      return false;
    }
  };

  /** True if this pawn move would land on the back rank (promotion required) */
  const isPromotion = (from: string, to: string) => {
    const piece = chess.get(from as Square);
    if (!piece || piece.type !== 'p') return false;
    return (piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1');
  };

  const onDrop = (sourceSquare: string, targetSquare: string, _pieceType: string) => {
    if (isPromotion(sourceSquare, targetSquare)) {
      if (autoPromote) return executeMove({ from: sourceSquare, to: targetSquare, promotion: 'q' });
      setMoveFrom(sourceSquare);
      setPendingPromotion({ from: sourceSquare, to: targetSquare });
      setOptionSquares({});
      return false; // keep piece in place until user picks
    }
    return executeMove({ from: sourceSquare, to: targetSquare, promotion: 'q' });
  };

  const getMoveOptions = (square: string) => {
    const moves = chess.moves({ square: square as Square, verbose: true });
    if (moves.length === 0) { setOptionSquares({}); return false; }
    const newOptions: Record<string, any> = {};
    moves.forEach((move) => {
      const isCapture = !!chess.get(move.to as Square) || move.flags.includes('e'); // 'e' = en passant flag
      newOptions[move.to] = {
        background: isCapture
          ? 'radial-gradient(circle, rgba(0,0,0,0.4) 85%, transparent 85%)'
          : 'radial-gradient(circle, rgba(0,0,0,0.4) 25%, transparent 25%)',
        borderRadius: '50%'
      };
    });
    setOptionSquares(newOptions);
    return true;
  };

  const onSquareClick = (square: string) => {
    if (gameStatus !== 'active' || isBotThinking || analysisIndex !== -1) return;
    if (!moveFrom) {
      const piece = chess.get(square as Square);
      if (piece && piece.color === chess.turn()) {
        setMoveFrom(square);
        getMoveOptions(square);
      }
      return;
    }
    if (square === moveFrom) { setMoveFrom(null); setOptionSquares({}); return; }
    const piece = chess.get(square as Square);
    if (piece && piece.color === chess.turn()) { setMoveFrom(square); getMoveOptions(square); return; }

    if (isPromotion(moveFrom, square)) {
      if (autoPromote) {
        executeMove({ from: moveFrom, to: square, promotion: 'q' });
      } else {
        setPendingPromotion({ from: moveFrom, to: square });
        setOptionSquares({});
      }
      return;
    }

    const success = executeMove({ from: moveFrom, to: square, promotion: 'q' });
    if (!success) { setMoveFrom(null); setOptionSquares({}); }
  };

  const startNewGame = async () => {
    try {
      const g = await createGame(difficulty);
      navigate(`/game/${g.id}`);
      window.location.reload();
    } catch {
      setErrorMsg('Failed to start new game');
    }
  };

  const { capturedWhite, capturedBlack } = getCapturedPieces(chess);
  const moveHistory = chess.history();

  // Live opening explorer via Lichess Masters DB
  const explorer = useOpeningExplorer(moveHistory);

  const maxEval = 15;
  let evalPercentage = 50;
  if (materialEval > 0) evalPercentage = 50 + (Math.min(materialEval, maxEval) / maxEval) * 50;
  else if (materialEval < 0) evalPercentage = 50 - (Math.min(Math.abs(materialEval), maxEval) / maxEval) * 50;

  let displayFen = fen;
  if (analysisIndex !== -1 && gameStatus !== 'active') {
    const tempChess = new Chess();
    const hist = chess.history();
    for (let i = 0; i <= analysisIndex; i++) tempChess.move(hist[i]);
    displayFen = tempChess.fen();
  }

  const isGothic = pieceSet === 'gothic';
  const isNeo = pieceSet === 'neo';


  const clockStyle = (active: boolean): React.CSSProperties => ({
    background: active ? 'rgba(59,130,246,0.25)' : 'rgba(0,0,0,0.3)',
    padding: '3px 10px', borderRadius: '4px',
    fontFamily: 'monospace', fontSize: '1.15rem', fontWeight: 'bold',
    border: active ? '1px solid rgba(59,130,246,0.5)' : '1px solid rgba(255,255,255,0.07)',
    color: active ? '#93c5fd' : '#e2e8f0',
    letterSpacing: '0.04em',
  });

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: zenMode ? '0.5rem' : '0.25rem 1.25rem 0.5rem' }}>

      <div className="game-layout">

        {/* BOARD COLUMN */}
        <div className="board-column">

          {/* Top Player: Sensei (Black) */}
          {!zenMode && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 2px', width: '100%' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.95rem', letterSpacing: '0.01em' }}>🤖 Sensei</strong>
                <div style={{ display: 'flex', gap: '2px', fontSize: '15px', color: '#e2e8f0', opacity: 0.9 }}>
                  {sortCaptured(capturedWhite).map((p, i) => <span key={i}>{pieceSymbolToComponent(p)}</span>)}
                  {materialEval < 0 && <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginLeft: '3px' }}>+{Math.abs(materialEval)}</span>}
                </div>
              </div>
              <div style={clockStyle(chess.turn() === 'b' && gameStatus === 'active')}>
                {formatTime(blackTime)}
              </div>
            </div>
          )}

          {/* Board + Eval Bar row */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>

            {/* Eval Bar */}
            {!zenMode && (
              <div style={{ width: '16px', borderRadius: '4px', overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', flexShrink: 0, background: '#333' }}>
                <div style={{ background: '#f8fafc', width: '100%', height: `${evalPercentage}%`, transition: 'height 0.5s ease' }} />
                <div style={{ background: '#1e293b', width: '100%', height: `${100 - evalPercentage}%`, transition: 'height 0.5s ease' }} />
                {materialEval !== 0 && (
                  <span style={{ position: 'absolute', top: materialEval > 0 ? '6px' : 'auto', bottom: materialEval < 0 ? '6px' : 'auto', left: 0, width: '100%', textAlign: 'center', color: materialEval > 0 ? '#000' : '#fff', fontWeight: 'bold', fontSize: '10px' }}>
                    {Math.abs(materialEval)}
                  </span>
                )}
              </div>
            )}

            {/* Board */}
            <div
              className="board-container animate-fade-in"
              style={{
                position: 'relative',
                filter: isGothic ? 'sepia(1) hue-rotate(200deg)' : isNeo ? 'saturate(1.5) contrast(1.1)' : 'none',
              }}
            >
              <Chessboard
                options={{
                  position: displayFen,
                  onPieceDrop: ({ sourceSquare, targetSquare, piece }) => {
                    if (!targetSquare) return false;
                    return onDrop(sourceSquare, targetSquare, piece.pieceType);
                  },
                  onSquareClick: ({ square }) => onSquareClick(square),
                  boardOrientation: boardOrientation,
                  darkSquareStyle: getThemeStyles(theme).customDarkSquareStyle,
                  lightSquareStyle: getThemeStyles(theme).customLightSquareStyle,
                  squareStyles: {
                    ...lastMoveSquares,
                    ...checkSquare,
                    ...optionSquares,
                    ...(moveFrom ? { [moveFrom]: { backgroundColor: 'rgba(59, 130, 246, 0.5)' } } : {})
                  },
                  animationDurationInMs: 300,
                  showAnimations: true,
                  allowDragging: gameStatus === 'active' && !isBotThinking && analysisIndex === -1
                }}
              />

              {gameStatus !== 'active' && analysisIndex === -1 && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', zIndex: 10, backdropFilter: 'blur(4px)' }}>
                  <h2 style={{ fontSize: '2rem', color: '#fff', marginBottom: '1.5rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
                    {gameStatus === 'white_won' ? '🏆 You Won!' : gameStatus === 'black_won' ? '🤖 Sensei Wins!' : '🤝 Draw!'}
                  </h2>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn-primary" onClick={startNewGame}><RotateCcw size={18} /> Rematch</button>
                    <button className="btn-secondary" onClick={() => navigate('/')}><HomeIcon size={18} /> Home</button>
                  </div>
                </div>
              )}

              {/* Promotion dialog */}
              {pendingPromotion && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', zIndex: 20, backdropFilter: 'blur(4px)' }}>
                  <div style={{ background: '#1e293b', borderRadius: '12px', padding: '1.25rem', border: '1px solid rgba(255,255,255,0.12)', textAlign: 'center' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Promote pawn to</p>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      {(['q', 'r', 'b', 'n'] as const).map((piece) => {
                        const isWhite = chess.turn() === 'w';
                        const emoji = {
                          q: isWhite ? '♕' : '♛',
                          r: isWhite ? '♖' : '♜',
                          b: isWhite ? '♗' : '♝',
                          n: isWhite ? '♘' : '♞',
                        }[piece];
                        const label = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }[piece];
                        return (
                          <button
                            key={piece}
                            onClick={() => {
                              executeMove({ from: pendingPromotion.from, to: pendingPromotion.to, promotion: piece });
                              setPendingPromotion(null);
                              setMoveFrom(null);
                            }}
                            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.6rem 0.8rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', transition: 'background 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(59,130,246,0.3)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                          >
                            <span style={{ fontSize: '2rem', lineHeight: 1 }}>{emoji}</span>
                            <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#64748b', background: 'none', border: 'none', cursor: 'pointer' }}
                      onClick={() => { setPendingPromotion(null); setMoveFrom(null); setOptionSquares({}); }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Player: You (White) */}
          {!zenMode && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 2px', width: '100%' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.95rem', letterSpacing: '0.01em' }}>👤 You</strong>
                <div style={{ display: 'flex', gap: '2px', fontSize: '15px', color: '#0f172a', WebkitTextStroke: '1px #f8fafc', opacity: 0.9 }}>
                  {sortCaptured(capturedBlack).map((p, i) => <span key={i}>{pieceSymbolToComponent(p)}</span>)}
                  {materialEval > 0 && <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginLeft: '3px', WebkitTextStroke: '0' }}>+{Math.abs(materialEval)}</span>}
                </div>
              </div>
              <div style={clockStyle(chess.turn() === 'w' && gameStatus === 'active')}>
                {formatTime(whiteTime)}
              </div>
            </div>
          )}
        </div>{/* end board-column */}

        {/* SIDEBAR */}
        {!zenMode && (
          <div className="sidebar-column glass-panel animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', minHeight: 0, overflow: 'hidden' }}>

            {/* Opening Explorer Panel */}
            <OpeningExplorer
              openingName={explorer.openingName}
              openingEco={explorer.openingEco}
              moves={explorer.moves}
              isLoading={explorer.isLoading}
              outOfBook={explorer.outOfBook}
              moveCount={moveHistory.length}
              lastKnownOpening={explorer.lastKnownOpening}
            />

            {/* Difficulty badge */}
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '-0.25rem' }}>
              <span style={{ color: '#64748b' }}>Difficulty:</span>
              <span style={{ background: difficulty === 'Easy' ? 'rgba(34,197,94,0.2)' : difficulty === 'Hard' ? 'rgba(239,68,68,0.2)' : 'rgba(234,179,8,0.2)', color: difficulty === 'Easy' ? '#4ade80' : difficulty === 'Hard' ? '#f87171' : '#fbbf24', padding: '1px 8px', borderRadius: '4px', fontWeight: 600 }}>{difficulty}</span>
            </div>

            {/* Move History */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Move History</h3>
              <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: '32px 1fr 1fr', gap: '2px', fontSize: '0.9rem', paddingRight: '4px' }}>
                {Array.from({ length: Math.ceil(chess.history().length / 2) }).map((_, i) => (
                  <React.Fragment key={i}>
                    <div style={{ color: '#94a3b8', padding: '4px 0', fontSize: '0.8rem' }}>{i + 1}.</div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: analysisIndex === i * 2 ? '#fff' : '#cbd5e1',
                        cursor: 'pointer', padding: '3px 6px', borderRadius: '3px',
                        background: analysisIndex === i * 2 ? 'rgba(59,130,246,0.4)' : 'transparent',
                      }}
                      onClick={() => setAnalysisIndex(i * 2)}
                    >
                      {chess.history()[i * 2]}
                    </div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: analysisIndex === i * 2 + 1 ? '#fff' : '#cbd5e1',
                        cursor: chess.history()[i * 2 + 1] ? 'pointer' : 'default',
                        padding: '3px 6px', borderRadius: '3px',
                        background: analysisIndex === i * 2 + 1 ? 'rgba(59,130,246,0.4)' : 'transparent',
                      }}
                      onClick={() => chess.history()[i * 2 + 1] && setAnalysisIndex(i * 2 + 1)}
                    >
                      {chess.history()[i * 2 + 1] || ''}
                    </div>
                  </React.Fragment>
                ))}
              </div>

              {gameStatus !== 'active' && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <button className="btn-secondary" onClick={() => setAnalysisIndex(prev => Math.max(-1, prev === -1 ? chess.history().length - 2 : prev - 1))}><ChevronLeft size={18} /></button>
                  <button className="btn-secondary" onClick={() => setAnalysisIndex(prev => prev === -1 ? -1 : Math.min(chess.history().length - 1, prev + 1))}><ChevronRight size={18} /></button>
                </div>
              )}
            </div>

            {/* Status & Actions */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem' }}>
              <div style={{ padding: '0.6rem', background: 'rgba(0,0,0,0.25)', borderRadius: '8px', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 600 }}>
                <span className={`status-indicator ${gameStatus !== 'active' ? 'status-over' : isBotThinking ? 'status-thinking' : 'status-active'}`} />
                {gameStatus !== 'active'
                  ? (gameStatus === 'white_won' ? '🏆 You Won!' : gameStatus === 'black_won' ? '🤖 Sensei Wins!' : '🤝 Game Drawn')
                  : isBotThinking
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>Sensei thinking<span style={{ letterSpacing: '2px', animation: 'pulse-glow 1s infinite' }}>...</span></span>
                    : 'Your turn'}
              </div>

              <div style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                <BrainCircuit size={12} style={{ display: 'inline', marginRight: '4px' }} />
                {isConnected ? <span style={{ color: '#22c55e' }}>Connected</span> : <span style={{ color: '#ef4444' }}>Disconnected</span>}
              </div>

              {errorMsg && <div style={{ color: '#ef4444', marginBottom: '0.5rem', fontSize: '0.85rem' }}>{errorMsg}</div>}

              {gameStatus === 'active' ? (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-secondary" style={{ flex: 1, padding: '8px' }} onClick={() => handleGameEnd('draw')}>
                    <Handshake size={15} /> Draw
                  </button>
                  <button className="btn-danger" style={{ flex: 1, padding: '8px' }} onClick={() => handleGameEnd('black_won')}>
                    <Flag size={15} /> Resign
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button className="btn-primary" style={{ width: '100%' }} onClick={startNewGame}>
                    <RotateCcw size={16} /> Rematch
                  </button>
                  <button className="btn-secondary" style={{ width: '100%' }} onClick={() => navigate('/')}>
                    <HomeIcon size={16} /> Home
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameView;
