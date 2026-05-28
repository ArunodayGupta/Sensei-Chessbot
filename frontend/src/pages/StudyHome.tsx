import { useNavigate } from 'react-router-dom';
import { BookOpen, Crown, ChevronRight, Sparkles } from 'lucide-react';

const StudyHome = () => {
  const navigate = useNavigate();

  const cards = [
    {
      id: 'openings',
      title: 'Openings',
      description: 'Explore chess openings by ECO code, learn the main lines and key variations with interactive boards.',
      icon: <BookOpen size={32} color="#60a5fa" />,
      href: '/study/openings',
      gradient: 'linear-gradient(135deg, rgba(59,130,246,0.2) 0%, rgba(37,99,235,0.08) 100%)',
      border: 'rgba(59,130,246,0.3)',
      glow: 'rgba(59,130,246,0.15)',
      badge: '1.e4 · 1.d4 · 1.Nf3 · 1.c4',
      badgeColor: '#93c5fd',
    },
    {
      id: 'endgames',
      title: 'Endgames',
      description: 'Master essential endgame techniques from basic checkmates to advanced rook and queen endings.',
      icon: <Crown size={32} color="#a855f7" />,
      href: '/study/endgames',
      gradient: 'linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(126,34,206,0.08) 100%)',
      border: 'rgba(168,85,247,0.3)',
      glow: 'rgba(168,85,247,0.15)',
      badge: 'Beginner · Intermediate · Advanced',
      badgeColor: '#c4b5fd',
    },
  ];

  return (
    <div style={{
      flex: 1,
      overflow: 'auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '3rem 1.5rem',
      position: 'relative',
    }}>
      {/* Background glows */}
      <div style={{ position: 'fixed', top: '15%', left: '5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '10%', right: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '3rem', zIndex: 1 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.25)',
          borderRadius: '20px', padding: '4px 14px', fontSize: '0.8rem',
          color: '#c4b5fd', fontWeight: 600, marginBottom: '1rem', letterSpacing: '0.04em',
        }}>
          <Sparkles size={13} />
          Study Mode
        </div>
        <h1 style={{
          fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, lineHeight: 1.1, margin: 0,
          background: 'linear-gradient(135deg, #60a5fa 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          Chess Academy
        </h1>
        <p style={{ marginTop: '0.75rem', fontSize: '1rem', color: '#94a3b8', lineHeight: '1.6', maxWidth: '460px' }}>
          Sharpen your game with interactive opening theory and endgame technique — powered by Lichess data.
        </p>
      </div>

      {/* Cards grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.75rem',
        maxWidth: '760px',
        width: '100%',
        zIndex: 1,
      }}>
        {cards.map(card => (
          <button
            key={card.id}
            id={`study-card-${card.id}`}
            onClick={() => navigate(card.href)}
            style={{
              background: card.gradient,
              border: `1px solid ${card.border}`,
              borderRadius: '20px',
              padding: '2rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.25s ease',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              backdropFilter: 'blur(12px)',
              boxShadow: `0 8px 32px ${card.glow}`,
              color: 'inherit',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(-6px)';
              (e.currentTarget as HTMLElement).style.boxShadow = `0 16px 48px ${card.glow}`;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px ${card.glow}`;
            }}
          >
            {/* Icon */}
            <div style={{
              width: '60px', height: '60px', borderRadius: '14px',
              background: 'rgba(255,255,255,0.06)', border: `1px solid ${card.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {card.icon}
            </div>

            {/* Text */}
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f1f5f9', margin: '0 0 0.5rem' }}>
                {card.title}
              </h2>
              <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.6', margin: 0 }}>
                {card.description}
              </p>
            </div>

            {/* Badge + arrow */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                fontSize: '0.72rem', color: card.badgeColor, fontWeight: 600,
                background: 'rgba(255,255,255,0.05)', borderRadius: '6px',
                padding: '3px 8px', letterSpacing: '0.03em',
              }}>
                {card.badge}
              </span>
              <ChevronRight size={18} color={card.badgeColor} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StudyHome;
