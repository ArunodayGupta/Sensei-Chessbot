import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeType = 'green' | 'wood' | 'blue' | 'dark';
type PieceSetType = 'classic' | 'neo' | 'gothic';
type DifficultyType = 'Easy' | 'Medium' | 'Hard';
type TimeControlType = 'bullet' | 'blitz' | 'rapid';

interface Settings {
  theme: ThemeType;
  pieceSet: PieceSetType;
  zenMode: boolean;
  autoPromote: boolean;
  soundOn: boolean;
  difficulty: DifficultyType;
  timeControl: TimeControlType;
}

interface SettingsContextType extends Settings {
  updateSettings: (newSettings: Partial<Settings>) => void;
}

const defaultSettings: Settings = {
  theme: 'green',
  pieceSet: 'classic',
  zenMode: false,
  autoPromote: true,
  soundOn: true,
  difficulty: 'Medium',
  timeControl: 'blitz'
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('chess_settings');
    if (saved) {
      try {
        return { ...defaultSettings, ...JSON.parse(saved) };
      } catch {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('chess_settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <SettingsContext.Provider value={{ ...settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};
