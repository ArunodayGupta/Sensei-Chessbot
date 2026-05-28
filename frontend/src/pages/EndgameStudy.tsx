import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';
import endgamesData from '../data/endgames.json';
import { createGame } from '../services/api';
import { useSettings } from '../context/SettingsContext';

const CATEGORY_LABELS: Record<string, string> = {
  'basic-checkmates': 'Basic Checkmates',
  'king-pawn': 'King & Pawn Endgames',
  'rook-endgames': 'Rook Endgames',
  'bishop-endgames': 'Bishop Endgames',
  'knight-endgames': 'Knight Endgames',
  'queen-endgames': 'Queen Endgames',
};

const DIFFICULTY_STYLES: Record<string, { color: string; bg: string }> = {
  beginner: { color: '#4ade80', bg: 'rgba(34,197,94,0.15)' },
  intermediate: { color: '#fbbf24', bg: 'rgba(234,179,8,0.15)' },
  advanced: { color: '#f87171', bg: 'rgba(239,68,68,0.15)' },
};

type EndgameItem = {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  description: string;
  fen: string;
  moves: string[];
  explanations: string[];
};

const EndgameStudy = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const { difficulty } = useSettings();

  const endgames = (endgamesData as EndgameItem[]).filter(e => e.category === category);
  const [activeIdx, setActiveIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(-1);
  const [fen, setFen] = useState('');
  const [isPracticing, setIsPracticing] = useState(false);
  const chessRef = useRef(new Chess());

  const endgame = endgames[activeIdx] ?? null;

  // Reset board when switching endgame
  useEffect(() => {
    if (!endgame) return;
    const c = new Chess(endgame.fen);
    chessRef.current = c;
    setFen(endgame.fen);
    setStepIdx(-1);
  }, [activeIdx, endgame]);

  const goToStep = (idx: number) => {
    if (!endgame) return;
    const c = new Chess(endgame.fen);
    for (let i = 0; i <= idx && i < endgame.moves.length; i++) {
      try {
        c.move(endgame.moves[i]);
      } catch {
        // SAN move failed — try it as a raw SAN
      }
    }
    chessRef.current = c;
    setFen(c.fen());
    setStepIdx(idx);
  };

  const handlePrev = () => {
    if (stepIdx <= -1) return;
    if (stepIdx === 0) {
      chessRef.current = new Chess(endgame!.fen);
      setFen(endgame!.fen);
      setStepIdx(-1);
    } else {
      goToStep(stepIdx - 1);
    }
  };

  const handleNext = () => {
    if (!endgame) return;
    const newStep = Math.min(endgame.moves.length - 1, stepIdx + 1);
    goToStep(newStep);
  };

  const handlePractice = async () => {
    setIsPracticing(true);
    try {
      if (!endgame) return;
      const game = await createGame(difficulty, endgame.fen);
      navigate(`/game/${game.id}`);
    } catch {
      alert('Failed to start game.');
      setIsPracticing(false);
    }
  };

  if (!endgame) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
        No endgames found for category: {category}
      </div>
    );
  }

  const diffStyle = DIFFICULTY_STYLES[endgame.difficulty] ?? DIFFICULTY_STYLES.beginner;
  const explanation = stepIdx >= 0 ? endgame.explanations[stepIdx] : endgame.description;
  const totalMoves = endgame.moves.length;

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem', position: 'relative' }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', right: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ maxWidth: '1100px', margin: '0 auto', zIndex: 1, position: 'relative' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#64748b' }}>
          <button onClick={() => navigate('/study')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}>Study</button>
          <ChevronRight size={14} />
          <button onClick={() => navigate('/study/endgames')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}>Endgames</button>
          <ChevronRight size={14} />
          <span style={{ color: '#e2e8f0' }}>{CATEGORY_LABELS[category ?? ''] || category}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2rem', alignItems: 'start' }}>

          {/* Board + controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ width: 'min(400px, 40vw)', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 12px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)' }}>
              <Chessboard
                options={{
                  position: fen,
                  boardOrientation: 'white',
                  darkSquareStyle: { backgroundColor: '#769656' },
                  lightSquareStyle: { backgroundColor: '#eeeed2' },
                  allowDragging: false,
                  animationDurationInMs: 350,
                  showAnimations: true,
                }}
              />
            </div>

            {/* Progress */}
            <div style={{ display: 'flex', gap: '3px', justifyContent: 'center' }}>
              {endgame.moves.map((_, i) => (
                <div
                  key={i}
                  style={{
                    height: '4px', flex: 1, borderRadius: '2px',
                    background: i <= stepIdx ? '#a855f7' : 'rgba(255,255,255,0.12)',
                    transition: 'background 0.3s',
                    maxWidth: '28px',
                  }}
                />
              ))}
            </div>

            {/* Step counter */}
            <div style={{ textAlign: 'center', fontSize: '0.82rem', color: '#64748b' }}>
              {stepIdx === -1 ? 'Starting position' : `Step ${stepIdx + 1} of ${totalMoves}`}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              <button
                id="endgame-reset"
                onClick={() => { chessRef.current = new Chess(endgame.fen); setFen(endgame.fen); setStepIdx(-1); }}
                className="btn-secondary" style={{ padding: '0.5rem 0.75rem' }}
              >
                <RotateCcw size={16} />
              </button>
              <button id="endgame-prev" onClick={handlePrev} className="btn-secondary" style={{ padding: '0.5rem 1rem' }} disabled={stepIdx < 0}>
                <ChevronLeft size={18} />
              </button>
              <button id="endgame-next" onClick={handleNext} className="btn-primary" style={{ padding: '0.5rem 1rem' }} disabled={stepIdx >= totalMoves - 1}>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Practice button */}
            <button
              id="btn-try-yourself"
              onClick={handlePractice}
              disabled={isPracticing}
              className="btn-secondary"
              style={{ width: '100%', justifyContent: 'center', opacity: isPracticing ? 0.7 : 1 }}
            >
              <Play size={16} fill="currentColor" />
              {isPracticing ? 'Starting…' : 'Try it Yourself'}
            </button>
          </div>

          {/* Right panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Lesson selector (if multiple endgames in category) */}
            {endgames.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {endgames.map((eg, i) => (
                  <button
                    key={eg.id}
                    id={`endgame-select-${eg.id}`}
                    onClick={() => setActiveIdx(i)}
                    style={{
                      padding: '0.4rem 0.9rem', borderRadius: '7px', fontSize: '0.82rem', fontWeight: 600,
                      cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                      background: activeIdx === i ? '#a855f7' : 'rgba(255,255,255,0.06)',
                      color: activeIdx === i ? '#fff' : '#94a3b8',
                      border: activeIdx === i ? 'none' : '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    {eg.title}
                  </button>
                ))}
              </div>
            )}

            {/* Title + difficulty */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'capitalize', color: diffStyle.color, background: diffStyle.bg, borderRadius: '5px', padding: '2px 8px' }}>
                  {endgame.difficulty}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{CATEGORY_LABELS[category ?? ''] || category}</span>
              </div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f1f5f9', margin: 0 }}>{endgame.title}</h1>
            </div>

            {/* Current explanation */}
            <div className="glass-panel" style={{ padding: '1rem', borderLeft: '3px solid #a855f7', minHeight: '80px' }}>
              <div style={{ fontSize: '0.75rem', color: '#a855f7', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {stepIdx === -1 ? 'Overview' : `Move ${stepIdx + 1} · ${endgame.moves[stepIdx]}`}
              </div>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.6', margin: 0 }}>
                {explanation}
              </p>
            </div>

            {/* Move sequence */}
            <div className="glass-panel" style={{ padding: '1rem' }}>
              <h3 style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.75rem' }}>Correct Technique</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {endgame.moves.map((move, i) => {
                  const moveNum = Math.floor(i / 2) + 1;
                  const isWhite = i % 2 === 0;
                  return (
                    <button
                      key={i}
                      onClick={() => goToStep(i)}
                      style={{
                        padding: '3px 8px', borderRadius: '5px', fontSize: '0.85rem',
                        cursor: 'pointer', fontFamily: 'inherit', fontWeight: i === stepIdx ? 700 : 400,
                        background: i < stepIdx ? 'rgba(168,85,247,0.15)' : i === stepIdx ? 'rgba(168,85,247,0.35)' : 'rgba(255,255,255,0.05)',
                        border: i === stepIdx ? '1px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.07)',
                        color: i === stepIdx ? '#c4b5fd' : i < stepIdx ? '#a78bfa' : '#cbd5e1',
                        transition: 'all 0.15s',
                      }}
                    >
                      {isWhite ? `${moveNum}.` : ''}{move}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* All explanations list */}
            <div className="glass-panel" style={{ padding: '1rem' }}>
              <h3 style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.75rem' }}>Step-by-Step Guide</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {endgame.explanations.map((exp, i) => (
                  <div
                    key={i}
                    onClick={() => goToStep(i)}
                    style={{
                      display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                      padding: '0.5rem 0.6rem', borderRadius: '7px', cursor: 'pointer',
                      background: i === stepIdx ? 'rgba(168,85,247,0.12)' : 'transparent',
                      border: i === stepIdx ? '1px solid rgba(168,85,247,0.25)' : '1px solid transparent',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div style={{
                      minWidth: '22px', height: '22px', borderRadius: '50%',
                      background: i <= stepIdx ? '#a855f7' : 'rgba(255,255,255,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.7rem', fontWeight: 700, color: i <= stepIdx ? '#fff' : '#64748b',
                      flexShrink: 0, transition: 'background 0.3s',
                    }}>
                      {i + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#a78bfa', marginBottom: '0.15rem' }}>{endgame.moves[i]}</div>
                      <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: '1.5' }}>{exp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EndgameStudy;
