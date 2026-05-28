import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { ChevronLeft, ChevronRight, Play, RotateCcw, Loader } from 'lucide-react';
import { createGame, getStudyExplorer } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { OPENINGS_DATA } from '../data/openings_study';

// Fallback opening data for ECOs not in the static list
const getFallbackOpening = (eco: string, moves: string) => {
  const sanMoves = moves.split(' ').map((uci, i) => ({ uci, san: uci, explanation: `Move ${i + 1} of the ${eco} opening` }));
  return { eco, name: eco, category: 'Other', description: '', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: sanMoves };
};

interface LichessMove {
  uci: string;
  san: string;
  white: number;
  draws: number;
  black: number;
}

const OpeningDetail = () => {
  const { eco } = useParams<{ eco: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { difficulty } = useSettings();

  const initialMoves = searchParams.get('moves') || '';
  const openingInfo = (eco && OPENINGS_DATA.find(o => o.eco === eco)) || getFallbackOpening(eco || '', initialMoves);

  const [chess] = useState(() => new Chess(openingInfo.fen));
  const [currentStep, setCurrentStep] = useState(-1);
  const [fen, setFen] = useState(openingInfo.fen);
  const [lichessMoves, setLichessMoves] = useState<LichessMove[]>([]);
  const [openingStats, setOpeningStats] = useState<{ white: number; draws: number; black: number } | null>(null);
  const [openingName, setOpeningName] = useState(openingInfo.name !== openingInfo.eco ? openingInfo.name : '');
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isPracticing, setIsPracticing] = useState(false);
  const chessRef = useRef(chess);

  const totalSteps = openingInfo.moves.length;

  // Fetch Lichess data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingStats(true);
      try {
        const data = await getStudyExplorer(initialMoves, 10);
        const total = (data.white ?? 0) + (data.draws ?? 0) + (data.black ?? 0);
        if (total > 0) {
          setOpeningStats({
            white: Math.round(((data.white ?? 0) / total) * 100),
            draws: Math.round(((data.draws ?? 0) / total) * 100),
            black: Math.round(((data.black ?? 0) / total) * 100),
          });
        }
        if (data.opening) setOpeningName(data.opening.name || '');
        setLichessMoves((data.moves || []).slice(0, 6));
      } catch {
        // Silent fail
      }
      setIsLoadingStats(false);
    };
    fetchData();
  }, [eco, initialMoves]);

  // Navigate to a specific step
  const goToStep = (step: number) => {
    const c = chessRef.current;
    c.reset();
    for (let i = 0; i <= step && i < openingInfo.moves.length; i++) {
      const uci = openingInfo.moves[i].uci;
      c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
    }
    setFen(c.fen());
    setCurrentStep(step);
  };

  const handlePrev = () => {
    const newStep = Math.max(-1, currentStep - 1);
    if (newStep === -1) {
      chessRef.current = new Chess(openingInfo.fen);
      setFen(openingInfo.fen);
      setCurrentStep(-1);
    } else {
      goToStep(newStep);
    }
  };

  const handleNext = () => {
    const newStep = Math.min(totalSteps - 1, currentStep + 1);
    goToStep(newStep);
  };

  const handlePractice = async () => {
    setIsPracticing(true);
    try {
      const game = await createGame(difficulty, fen);
      navigate(`/game/${game.id}`);
    } catch {
      alert('Failed to start game.');
      setIsPracticing(false);
    }
  };

  const currentMoveInfo = currentStep >= 0 ? openingInfo.moves[currentStep] : null;
  const whoseTurn = (currentStep + 1) % 2 === 0 ? 'White to move' : 'Black to move';

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem', position: 'relative' }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ maxWidth: '1100px', margin: '0 auto', zIndex: 1, position: 'relative' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#64748b' }}>
          <button onClick={() => navigate('/study')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}>Study</button>
          <ChevronRight size={14} />
          <button onClick={() => navigate('/study/openings')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}>Openings</button>
          <ChevronRight size={14} />
          <span style={{ color: '#e2e8f0' }}>{eco}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2rem', alignItems: 'start' }}>

          {/* Board + controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Board */}
            <div style={{ width: 'min(420px, 42vw)', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 12px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)' }}>
              <Chessboard
                options={{
                  position: fen,
                  boardOrientation: 'white',
                  darkSquareStyle: { backgroundColor: '#769656' },
                  lightSquareStyle: { backgroundColor: '#eeeed2' },
                  allowDragging: false,
                  animationDurationInMs: 300,
                  showAnimations: true,
                }}
              />
            </div>

            {/* Turn indicator */}
            <div style={{ textAlign: 'center', fontSize: '0.82rem', color: '#64748b', fontWeight: 500 }}>
              {currentStep === -1 ? 'Starting position' : `Move ${currentStep + 1} · ${whoseTurn}`}
            </div>

            {/* Move controls */}
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              <button
                id="btn-reset"
                onClick={() => { chessRef.current = new Chess(openingInfo.fen); setFen(openingInfo.fen); setCurrentStep(-1); }}
                className="btn-secondary"
                style={{ padding: '0.5rem 0.75rem' }}
              >
                <RotateCcw size={16} />
              </button>
              <button id="btn-prev" onClick={handlePrev} className="btn-secondary" style={{ padding: '0.5rem 1rem' }} disabled={currentStep < 0}>
                <ChevronLeft size={18} />
              </button>
              <button id="btn-next" onClick={handleNext} className="btn-primary" style={{ padding: '0.5rem 1rem' }} disabled={currentStep >= totalSteps - 1}>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Practice button */}
            <button
              id="btn-practice"
              onClick={handlePractice}
              disabled={isPracticing}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', opacity: isPracticing ? 0.7 : 1 }}
            >
              <Play size={16} fill="currentColor" />
              {isPracticing ? 'Starting…' : 'Practice this Opening'}
            </button>
          </div>

          {/* Right panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Opening name & ECO */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#60a5fa', background: 'rgba(59,130,246,0.15)', borderRadius: '5px', padding: '2px 8px', letterSpacing: '0.05em' }}>{eco}</span>
                {openingName && <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{openingName}</span>}
              </div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f1f5f9', margin: 0 }}>{openingInfo.name}</h1>
            </div>

            {/* Win rate stats */}
            <div className="glass-panel" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>Win Rate · Lichess Database</span>
                {isLoadingStats && <Loader size={13} color="#64748b" style={{ animation: 'spin 1s linear infinite' }} />}
              </div>
              {openingStats ? (
                <>
                  <div style={{ display: 'flex', borderRadius: '6px', overflow: 'hidden', height: '10px' }}>
                    <div style={{ width: `${openingStats.white}%`, background: '#e2e8f0', transition: 'width 0.6s ease' }} />
                    <div style={{ width: `${openingStats.draws}%`, background: '#64748b', transition: 'width 0.6s ease' }} />
                    <div style={{ width: `${openingStats.black}%`, background: '#334155', transition: 'width 0.6s ease' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.6rem' }}>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#e2e8f0' }}>{openingStats.white}%</div><div style={{ fontSize: '0.72rem', color: '#64748b' }}>White</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#94a3b8' }}>{openingStats.draws}%</div><div style={{ fontSize: '0.72rem', color: '#64748b' }}>Draw</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#64748b' }}>{openingStats.black}%</div><div style={{ fontSize: '0.72rem', color: '#64748b' }}>Black</div></div>
                  </div>
                </>
              ) : !isLoadingStats ? (
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>No stats available</div>
              ) : null}
            </div>

            {/* Move explanation */}
            {currentMoveInfo && (
              <div className="glass-panel" style={{ padding: '1rem', borderLeft: '3px solid #60a5fa' }}>
                <div style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Move {currentStep + 1} · {currentMoveInfo.san}
                </div>
                <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6', margin: 0 }}>
                  {currentMoveInfo.explanation}
                </p>
              </div>
            )}

            {/* Move list */}
            <div className="glass-panel" style={{ padding: '1rem' }}>
              <h3 style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.75rem' }}>Main Line</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {openingInfo.moves.map((m, i) => {
                  const moveNum = Math.floor(i / 2) + 1;
                  const isWhite = i % 2 === 0;
                  return (
                    <button
                      key={i}
                      onClick={() => goToStep(i)}
                      style={{
                        padding: '3px 8px', borderRadius: '5px', fontSize: '0.85rem',
                        cursor: 'pointer', fontFamily: 'inherit', fontWeight: i === currentStep ? 700 : 400,
                        background: i === currentStep ? 'rgba(59,130,246,0.35)' : 'rgba(255,255,255,0.05)',
                        border: i === currentStep ? '1px solid rgba(59,130,246,0.5)' : '1px solid rgba(255,255,255,0.07)',
                        color: i === currentStep ? '#93c5fd' : '#cbd5e1',
                        transition: 'all 0.15s',
                      }}
                    >
                      {isWhite ? `${moveNum}.` : ''}{m.san}
                    </button>
                  );
                })}
              </div>
            </div>



            {/* Lichess continuations */}
            {lichessMoves.length > 0 && (
              <div className="glass-panel" style={{ padding: '1rem' }}>
                <h3 style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.75rem' }}>Popular Continuations · Lichess</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {lichessMoves.map((m, i) => {
                    const total = m.white + m.draws + m.black;
                    const whiteP = total > 0 ? Math.round((m.white / total) * 100) : 0;
                    return (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.4rem 0', borderBottom: i < lichessMoves.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                        <span style={{ fontWeight: 700, color: '#93c5fd', fontSize: '0.9rem', minWidth: '40px' }}>{m.san}</span>
                        <div style={{ flex: 1, height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                          <div style={{ width: `${whiteP}%`, height: '100%', background: '#e2e8f0' }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', minWidth: '30px', textAlign: 'right' }}>{whiteP}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpeningDetail;
