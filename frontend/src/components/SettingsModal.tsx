import { X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const SettingsModal = ({ onClose }: { onClose: () => void }) => {
  const { theme, pieceSet, zenMode, autoPromote, soundOn, updateSettings } = useSettings();

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div className="glass-panel" style={{ width: '400px', padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
          <X size={24} />
        </button>
        <h2 style={{ marginBottom: '1.5rem' }}>Settings</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Board Theme</span>
            <select style={{ background: '#1e293b', color: '#fff', padding: '4px', borderRadius: '4px' }} value={theme} onChange={(e) => updateSettings({ theme: e.target.value as any })}>
              <option value="dark">Dark Tournament</option>
              <option value="green">Classic Green</option>
              <option value="wood">Wood</option>
              <option value="blue">Blue Ice</option>
            </select>
          </label>
          
          <label style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Piece Set</span>
            <select style={{ background: '#1e293b', color: '#fff', padding: '4px', borderRadius: '4px' }} value={pieceSet} onChange={(e) => updateSettings({ pieceSet: e.target.value as any })}>
              <option value="classic">Classic</option>
              <option value="neo">Neo</option>
              <option value="gothic">Gothic</option>
            </select>
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Zen Mode</span>
            <input type="checkbox" checked={zenMode} onChange={(e) => updateSettings({ zenMode: e.target.checked })} />
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Auto-Promote to Queen</span>
            <input type="checkbox" checked={autoPromote} onChange={(e) => updateSettings({ autoPromote: e.target.checked })} />
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Sound Effects</span>
            <input type="checkbox" checked={soundOn} onChange={(e) => updateSettings({ soundOn: e.target.checked })} />
          </label>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
