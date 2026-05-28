import { useState } from 'react';
import { Settings as SettingsIcon, BrainCircuit, GraduationCap } from 'lucide-react';
import SettingsModal from './SettingsModal';
import { useSettings } from '../context/SettingsContext';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { zenMode } = useSettings();
  const location = useLocation();
  const isStudy = location.pathname.startsWith('/study');

  if (zenMode) return null;

  return (
    <>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 1.5rem', background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0, zIndex: 50 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: '#fff' }}>
          <BrainCircuit color="#3b82f6" />
          <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>Sensei AlphaZero</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link
            id="nav-study-link"
            to="/study"
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              textDecoration: 'none', padding: '0.45rem 0.9rem', borderRadius: '8px',
              fontSize: '0.9rem', fontWeight: 600, transition: 'all 0.2s',
              background: isStudy ? 'rgba(168,85,247,0.18)' : 'rgba(255,255,255,0.06)',
              color: isStudy ? '#c4b5fd' : '#94a3b8',
              border: isStudy ? '1px solid rgba(168,85,247,0.35)' : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <GraduationCap size={16} />
            Study
          </Link>
          <button className="btn-secondary" onClick={() => setIsSettingsOpen(true)} style={{ padding: '0.5rem' }}>
            <SettingsIcon size={20} />
          </button>
        </div>
      </nav>

      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
    </>
  );
};

export default Navbar;
