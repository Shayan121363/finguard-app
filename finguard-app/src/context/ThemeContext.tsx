import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ObsidianTheme,
  THEMES,
  type AppTheme,
  type ThemeMode,
  type ThemePreset,
} from '../constants/theme';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  preset: ThemePreset;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
  setPreset: (preset: ThemePreset) => void;
}

const THEME_STORAGE_KEY = 'finguard_theme_preset';

const ThemeContext = createContext<ThemeContextValue>({
  theme: ObsidianTheme,
  mode: 'dark',
  preset: 'obsidian',
  toggleTheme: () => {},
  setMode: () => {},
  setPreset: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preset, setPresetState] = useState<ThemePreset>('obsidian');
  const [lastDarkPreset, setLastDarkPreset] = useState<ThemePreset>('obsidian');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved && saved in THEMES) {
          const p = saved as ThemePreset;
          setPresetState(p);
          if (p !== 'light') setLastDarkPreset(p);
        }
      })
      .catch(() => {});
  }, []);

  const setPreset = (next: ThemePreset) => {
    setPresetState(next);
    if (next !== 'light') setLastDarkPreset(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
  };

  const setMode = (next: ThemeMode) => {
    setPreset(next === 'light' ? 'light' : lastDarkPreset);
  };

  const theme = THEMES[preset] || ObsidianTheme;

  const toggleTheme = () => {
    setMode(theme.mode === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        mode: theme.mode,
        preset,
        toggleTheme,
        setMode,
        setPreset,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
