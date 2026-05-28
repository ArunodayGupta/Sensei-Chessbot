import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Search, Loader, BookOpen } from 'lucide-react';
import { getStudyExplorer } from '../services/api';
import { OPENINGS_DATA } from '../data/openings_study';

// ECO groups with first moves
const OPENING_GROUPS = [
  {
    id: 'Open Games',
    label: 'Open Games',
    color: '#60a5fa',
    glowColor: 'rgba(59,130,246,0.15)',
    openings: OPENINGS_DATA.filter(o => o.category === 'Open Games').map(o => ({
      eco: o.eco, name: o.name, moves: o.moves.map(m => m.uci).join(' '), description: o.description
    }))
  },
  {
    id: 'Semi-Open Games',
    label: 'Semi-Open Games',
    color: '#a855f7',
    glowColor: 'rgba(168,85,247,0.15)',
    openings: OPENINGS_DATA.filter(o => o.category === 'Semi-Open Games').map(o => ({
      eco: o.eco, name: o.name, moves: o.moves.map(m => m.uci).join(' '), description: o.description
    }))
  },
  {
    id: 'Closed Games',
    label: 'Closed Games',
    color: '#22c55e',
    glowColor: 'rgba(34,197,94,0.15)',
    openings: OPENINGS_DATA.filter(o => o.category === 'Closed Games').map(o => ({
      eco: o.eco, name: o.name, moves: o.moves.map(m => m.uci).join(' '), description: o.description
    }))
  },
  {
    id: 'Flank Openings',
    label: 'Flank Openings',
    color: '#f59e0b',
    glowColor: 'rgba(245,158,11,0.15)',
    openings: OPENINGS_DATA.filter(o => o.category === 'Flank Openings').map(o => ({
      eco: o.eco, name: o.name, moves: o.moves.map(m => m.uci).join(' '), description: o.description
    }))
  }
];

interface OpeningStats {
  white: number;
  draws: number;
  black: number;
}

const fetchOpeningStats = async (moves: string): Promise<OpeningStats | null> => {
  try {
    const data = await getStudyExplorer(moves, 0);
    const total = (data.white ?? 0) + (data.draws ?? 0) + (data.black ?? 0);
    if (total === 0) return null;
    return {
      white: Math.round(((data.white ?? 0) / total) * 100),
      draws: Math.round(((data.draws ?? 0) / total) * 100),
      black: Math.round(((data.black ?? 0) / total) * 100),
    };
  } catch {
    return null;
  }
};

const WinRateBar = ({ stats }: { stats: OpeningStats | null }) => {
  if (!stats) {
    return (
      <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.07)', marginTop: '0.5rem' }} />
    );
  }
  return (
    <div style={{ marginTop: '0.6rem' }}>
      <div style={{ display: 'flex', borderRadius: '4px', overflow: 'hidden', height: '7px' }}>
        <div style={{ width: `${stats.white}%`, background: '#e2e8f0', transition: 'width 0.5s ease' }} />
        <div style={{ width: `${stats.draws}%`, background: '#64748b', transition: 'width 0.5s ease' }} />
        <div style={{ width: `${stats.black}%`, background: '#334155', transition: 'width 0.5s ease' }} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.3rem' }}>
        <span style={{ fontSize: '0.68rem', color: '#e2e8f0' }}>⬜ {stats.white}%</span>
        <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>➖ {stats.draws}%</span>
        <span style={{ fontSize: '0.68rem', color: '#64748b' }}>⬛ {stats.black}%</span>
      </div>
    </div>
  );
};

const OpeningsBrowser = () => {
  const navigate = useNavigate();
  const [activeGroup, setActiveGroup] = useState('Open Games');
  const [statsCache, setStatsCache] = useState<Record<string, OpeningStats | null>>({});
  const [loadingStats, setLoadingStats] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');

  const currentGroup = OPENING_GROUPS.find(g => g.id === activeGroup)!;

  const loadStats = useCallback(async (eco: string, moves: string) => {
    if (statsCache[eco] !== undefined || loadingStats[eco]) return;
    setLoadingStats(prev => ({ ...prev, [eco]: true }));
    const stats = await fetchOpeningStats(moves);
    setStatsCache(prev => ({ ...prev, [eco]: stats }));
    setLoadingStats(prev => ({ ...prev, [eco]: false }));
  }, [statsCache, loadingStats]);

  useEffect(() => {
    // Load stats for visible openings
    currentGroup.openings.forEach(op => {
      loadStats(op.eco, op.moves);
    });
  }, [activeGroup, currentGroup.openings, loadStats]);

  const filteredOpenings = currentGroup.openings.filter(op =>
    op.name.toLowerCase().includes(search.toLowerCase()) ||
    op.eco.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '2rem 1.5rem', position: 'relative' }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', right: '10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ maxWidth: '1000px', margin: '0 auto', zIndex: 1, position: 'relative' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#64748b' }}>
          <button onClick={() => navigate('/study')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}>Study</button>
          <ChevronRight size={14} />
          <span style={{ color: '#e2e8f0' }}>Openings</span>
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
              <BookOpen size={24} color="#60a5fa" />
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f1f5f9', margin: 0 }}>Openings Browser</h1>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>Win-rate data from Lichess · Rapid & Classical · 1800–2200</p>
          </div>

          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              id="opening-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search openings..."
              style={{
                background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', padding: '0.5rem 0.75rem 0.5rem 2rem',
                color: '#f1f5f9', fontSize: '0.85rem', outline: 'none', fontFamily: 'inherit', width: '220px',
              }}
            />
          </div>
        </div>

        {/* Group tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {OPENING_GROUPS.map(group => (
            <button
              key={group.id}
              id={`tab-${group.id}`}
              onClick={() => { setActiveGroup(group.id); setSearch(''); }}
              style={{
                padding: '0.5rem 1.1rem', borderRadius: '8px', fontSize: '0.88rem', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                background: activeGroup === group.id ? group.color : 'rgba(255,255,255,0.05)',
                color: activeGroup === group.id ? '#0f172a' : '#94a3b8',
                border: activeGroup === group.id ? 'none' : '1px solid rgba(255,255,255,0.1)',
              }}
            >
              {group.label}
            </button>
          ))}
        </div>

        {/* Opening cards grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {filteredOpenings.map(op => (
            <button
              key={op.eco}
              id={`opening-${op.eco}`}
              onClick={() => navigate(`/study/openings/${op.eco}?moves=${op.moves}`)}
              style={{
                background: 'rgba(30,41,59,0.7)', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '14px', padding: '1.1rem',
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                display: 'flex', flexDirection: 'column', gap: '0.3rem',
                color: 'inherit', fontFamily: 'inherit',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = `${currentGroup.color}60`;
                (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${currentGroup.glowColor}`;
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 700, color: currentGroup.color,
                  background: `${currentGroup.color}18`, borderRadius: '4px',
                  padding: '2px 7px', letterSpacing: '0.05em',
                }}>
                  {op.eco}
                </span>
                {loadingStats[op.eco] && <Loader size={12} color="#64748b" style={{ animation: 'spin 1s linear infinite' }} />}
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginTop: '0.2rem' }}>{op.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.4' }}>{op.description}</div>
              <WinRateBar stats={statsCache[op.eco] ?? null} />
            </button>
          ))}
        </div>

        {filteredOpenings.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
            No openings found for "{search}"
          </div>
        )}
      </div>
    </div>
  );
};

export default OpeningsBrowser;
