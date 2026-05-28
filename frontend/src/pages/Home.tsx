import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, BrainCircuit, Cpu, Zap, Shield, GraduationCap } from 'lucide-react';
import { createGame } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';

const RUY_LOPEZ = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'd3', 'd6'];

const Home = () => {
  const navigate = useNavigate();
  const { difficulty, timeControl, updateSettings } = useSettings();

  const [showcaseChess] = useState(new Chess());
  const [showcaseFen, setShowcaseFen] = useState(showcaseChess.fen());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < RUY_LOPEZ.length) {
        showcaseChess.move(RUY_LOPEZ[idx++]);
        setShowcaseFen(showcaseChess.fen());
      } else {
        showcaseChess.reset();
        setShowcaseFen(showcaseChess.fen());
        idx = 0;
      }
    }, 1400);
    return () => clearInterval(interval);
  }, [showcaseChess]);

  const handleStartGame = async () => {
    setIsLoading(true);
    try {
      const game = await createGame(difficulty);
      navigate(`/game/${game.id}`);
    } catch {
      alert('Failed to start game. Make sure the backend is running.');
      setIsLoading(false);
    }
  };

  const selectStyle = {
    background: '#1e293b',
    color: '#f1f5f9',
    padding: '0.55rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.12)',
    fontSize: '0.95rem',
    width: '100%',
    cursor: 'pointer',
    outline: 'none',
  } as React.CSSProperties;

  const features = [
    { icon: <Cpu size={18} color="#a855f7" />, label: 'ResNet AI', sub: 'Deep Policy & Value Net' },
    { icon: <Zap size={18} color="#eab308" />, label: 'AlphaZero MCTS', sub: 'Neural-guided search' },
    { icon: <Shield size={18} color="#22c55e" />, label: 'Real-time', sub: 'Django WebSockets' },
  ];

  return (
    <div style={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.5rem', minHeight: 0 }}>

      {/* Subtle background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', right: '10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', maxWidth: '1100px', width: '100%', alignItems: 'center', zIndex: 1 }}>

        {/* ── Left Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Hero title */}
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: '20px', padding: '4px 12px', fontSize: '0.8rem', color: '#93c5fd', fontWeight: 600, marginBottom: '1rem', letterSpacing: '0.04em' }}>
              <BrainCircuit size={14} /> AlphaZero-Style Engine
            </div>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, lineHeight: 1.1, margin: 0, background: 'linear-gradient(135deg, #60a5fa 0%, #a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Sensei<br />AlphaZero
            </h1>
            <p style={{ marginTop: '0.75rem', fontSize: '1rem', color: '#94a3b8', lineHeight: '1.6', maxWidth: '380px' }}>
              A custom deep neural network chess engine built with PyTorch, Monte Carlo Tree Search, and Django WebSockets.
            </p>
          </div>

          {/* Settings card */}
          <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>Match Settings</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Difficulty</span>
                <select style={selectStyle} value={difficulty} onChange={e => updateSettings({ difficulty: e.target.value as any })}>
                  <option value="Easy">Easy · 10 Sims</option>
                  <option value="Medium">Medium · 50 Sims</option>
                  <option value="Hard">Hard · 200 Sims</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Time Control</span>
                <select style={selectStyle} value={timeControl} onChange={e => updateSettings({ timeControl: e.target.value as any })}>
                  <option value="bullet">Bullet · 1 min</option>
                  <option value="blitz">Blitz · 5 min</option>
                  <option value="rapid">Rapid · 10 min</option>
                </select>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                id="btn-start-match"
                onClick={handleStartGame}
                disabled={isLoading}
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center', padding: '0.75rem', fontSize: '1rem', opacity: isLoading ? 0.7 : 1 }}
              >
                <Play size={20} fill="currentColor" />
                {isLoading ? 'Starting…' : 'Play Now'}
              </button>
              <button
                id="btn-study"
                onClick={() => navigate('/study')}
                className="btn-secondary"
                style={{ justifyContent: 'center', padding: '0.75rem 1.1rem', fontSize: '1rem', border: '1px solid rgba(168,85,247,0.3)', color: '#c4b5fd', background: 'rgba(168,85,247,0.1)' }}
              >
                <GraduationCap size={20} />
                Study
              </button>
            </div>
          </div>

          {/* Feature chips */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {features.map(f => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '0.4rem 0.75rem' }}>
                {f.icon}
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#e2e8f0' }}>{f.label}</div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{f.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Column: Showcase Board ── */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{
            width: 'min(420px, 42vw)',
            transform: 'perspective(900px) rotateY(-8deg) rotateX(3deg)',
            boxShadow: '-16px 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.05)',
            borderRadius: '10px',
            overflow: 'hidden',
            transition: 'transform 0.3s ease',
          }}>
            <Chessboard
              options={{
                position: showcaseFen,
                boardOrientation: 'white',
                darkSquareStyle: { backgroundColor: '#769656' },
                lightSquareStyle: { backgroundColor: '#eeeed2' },
                allowDragging: false,
                animationDurationInMs: 500,
                showAnimations: true,
              }}
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;
