import { useNavigate } from 'react-router-dom';
import { ChevronRight, Crown, Star, Lock } from 'lucide-react';

const ENDGAME_CATEGORIES = [
  {
    id: 'basic-checkmates',
    title: 'Basic Checkmates',
    description: 'Essential checkmating patterns every player must know',
    icon: '♔',
    color: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.15)',
    border: 'rgba(245,158,11,0.3)',
    difficulty: 'Beginner',
    difficultyColor: '#4ade80',
    difficultyBg: 'rgba(34,197,94,0.15)',
    lessons: 3,
  },
  {
    id: 'pawn-endgames',
    title: 'Pawn Endgames',
    description: 'Master opposition, key squares, and the rule of the square',
    icon: '♙',
    color: '#60a5fa',
    glowColor: 'rgba(59,130,246,0.15)',
    border: 'rgba(59,130,246,0.3)',
    difficulty: 'Intermediate',
    difficultyColor: '#fbbf24',
    difficultyBg: 'rgba(234,179,8,0.15)',
    lessons: 1,
  },
  {
    id: 'rook-endgames',
    title: 'Rook Endgames',
    description: 'Lucena and Philidor positions — the most critical rook techniques',
    icon: '♖',
    color: '#a855f7',
    glowColor: 'rgba(168,85,247,0.15)',
    border: 'rgba(168,85,247,0.3)',
    difficulty: 'Advanced',
    difficultyColor: '#f87171',
    difficultyBg: 'rgba(239,68,68,0.15)',
    lessons: 2,
  },
];

const EndgamesBrowser = () => {
  const navigate = useNavigate();

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '2rem 1.5rem', position: 'relative' }}>
      {/* Background glows */}
      <div style={{ position: 'fixed', top: '15%', right: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', left: '5%', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(245,158,11,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#64748b' }}>
          <button onClick={() => navigate('/study')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}>Study</button>
          <ChevronRight size={14} />
          <span style={{ color: '#e2e8f0' }}>Endgames</span>
        </div>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
            <Crown size={24} color="#a855f7" />
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f1f5f9', margin: 0 }}>Endgame Studies</h1>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
            Master the most important endgame techniques — step by step, move by move.
          </p>
        </div>

        {/* Difficulty legend */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Beginner', color: '#4ade80', bg: 'rgba(34,197,94,0.15)', icon: <Star size={11} /> },
            { label: 'Intermediate', color: '#fbbf24', bg: 'rgba(234,179,8,0.15)', icon: <Star size={11} /> },
            { label: 'Advanced', color: '#f87171', bg: 'rgba(239,68,68,0.15)', icon: <Lock size={11} /> },
          ].map(d => (
            <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: d.bg, borderRadius: '6px', padding: '3px 10px' }}>
              <span style={{ color: d.color }}>{d.icon}</span>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: d.color }}>{d.label}</span>
            </div>
          ))}
        </div>

        {/* Category cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.25rem' }}>
          {ENDGAME_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              id={`endgame-cat-${cat.id}`}
              onClick={() => navigate(`/study/endgames/${cat.id}`)}
              style={{
                background: 'rgba(30,41,59,0.7)', backdropFilter: 'blur(12px)',
                border: `1px solid ${cat.border}`,
                borderRadius: '16px', padding: '1.25rem',
                cursor: 'pointer', textAlign: 'left',
                display: 'flex', flexDirection: 'column', gap: '0.75rem',
                transition: 'all 0.25s', color: 'inherit', fontFamily: 'inherit',
                boxShadow: `0 4px 16px ${cat.glowColor}`,
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 32px ${cat.glowColor}`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 16px ${cat.glowColor}`;
              }}
            >
              {/* Icon + difficulty */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '2rem', lineHeight: 1, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))' }}>{cat.icon}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: cat.difficultyColor, background: cat.difficultyBg, borderRadius: '5px', padding: '2px 8px' }}>
                  {cat.difficulty}
                </span>
              </div>

              {/* Text */}
              <div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.3rem' }}>{cat.title}</div>
                <div style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: '1.5' }}>{cat.description}</div>
              </div>

              {/* Footer */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.6rem' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{cat.lessons} lesson{cat.lessons > 1 ? 's' : ''}</span>
                <ChevronRight size={16} color={cat.color} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EndgamesBrowser;
