import { BookOpen, TrendingUp, Loader2, BookX } from 'lucide-react';
import { type ExplorerMove, winRate } from '../hooks/useOpeningExplorer';

interface Props {
  openingName: string;
  openingEco: string | null;
  moves: ExplorerMove[];
  isLoading: boolean;
  outOfBook: boolean;
  moveCount: number;
  lastKnownOpening: string;
}

function WinBar({ m }: { m: ExplorerMove }) {
  const total = m.white + m.draws + m.black;
  if (total === 0) return null;
  const wp = Math.round((m.white / total) * 100);
  const dp = Math.round((m.draws / total) * 100);
  const bp = 100 - wp - dp;
  return (
    <div style={{ display: 'flex', height: '5px', borderRadius: '3px', overflow: 'hidden', width: '100%' }}>
      <div style={{ width: `${wp}%`, background: '#f1f5f9' }} />
      <div style={{ width: `${dp}%`, background: '#475569' }} />
      <div style={{ width: `${bp}%`, background: '#1e293b' }} />
    </div>
  );
}

export default function OpeningExplorer({ openingName, openingEco, moves, isLoading, outOfBook, moveCount, lastKnownOpening }: Props) {
  const hasMoves = moves.length > 0;

  return (
    <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.75rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.5rem' }}>
        <BookOpen size={13} color="#3b82f6" />
        <span style={{ color: '#64748b', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
          Opening Explorer
        </span>
        {isLoading && (
          <Loader2 size={11} color="#64748b" style={{ marginLeft: 'auto', animation: 'spin 1s linear infinite' }} />
        )}
      </div>

      {/* Opening name — always shown once a move is played */}
      {moveCount > 0 ? (
        <div style={{ marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {openingEco && (
            <span style={{
              display: 'inline-block', background: 'rgba(59,130,246,0.2)', color: '#93c5fd',
              fontSize: '0.7rem', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', letterSpacing: '0.05em'
            }}>
              {openingEco}
            </span>
          )}
          <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#e2e8f0' }}>{openingName}</span>
        </div>
      ) : (
        <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '0.6rem', fontStyle: 'italic' }}>
          Play a move to identify the opening
        </div>
      )}

      {/* Master moves table */}
      {hasMoves && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.35rem' }}>
            <TrendingUp size={11} color="#22c55e" />
            <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Top master moves
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {moves.map((m, i) => {
              const wr = winRate(m);
              const total = m.white + m.draws + m.black;
              const count = total >= 1000 ? `${(total / 1000).toFixed(1)}k` : `${total}`;
              return (
                <div key={m.san}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '0.68rem', color: '#475569', width: '12px', flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color: '#f1f5f9', width: '38px', flexShrink: 0 }}>{m.san}</span>
                    <WinBar m={m} />
                    <span style={{
                      fontSize: '0.72rem', fontWeight: 700, width: '30px', textAlign: 'right', flexShrink: 0,
                      color: wr >= 55 ? '#4ade80' : wr <= 45 ? '#f87171' : '#94a3b8',
                    }}>
                      {wr}%
                    </span>
                    <span style={{ fontSize: '0.63rem', color: '#475569', width: '28px', textAlign: 'right', flexShrink: 0 }}>
                      {count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '5px', fontSize: '0.62rem', color: '#475569' }}>
            {[['#f1f5f9', 'White'], ['#475569', 'Draw'], ['#1e293b', 'Black']].map(([bg, label]) => (
              <span key={label} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '2px', background: bg, border: bg === '#1e293b' ? '1px solid #334155' : 'none' }} />
                {label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Out of book notice */}
      {!isLoading && moveCount > 0 && outOfBook && (
        <div style={{ marginTop: '2px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: '#475569', fontStyle: 'italic' }}>
            <BookX size={12} />
            Out of book
          </div>
          {lastKnownOpening && lastKnownOpening !== 'Starting Position' && lastKnownOpening !== 'Custom Game' && (
            <div style={{ marginTop: '4px', fontSize: '0.72rem', color: '#64748b' }}>
              Last known: <span style={{ color: '#94a3b8', fontWeight: 600 }}>{lastKnownOpening}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
