export type ThemeMode = 'dark' | 'light';
export type ThemePreset = 'obsidian' | 'light' | 'graphite' | 'forest';

export interface AppTheme {
  mode: ThemeMode;
  preset: ThemePreset;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    primary: string;
    primarySoft: string;
    primaryText: string;
    danger: string;
    dangerSoft: string;
    warning: string;
    warningSoft: string;
    info: string;
    infoSoft: string;
    tabBar: string;
    tabBarBorder: string;
    inputBg: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
}

const sharedLayout = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
  },
};

export const ObsidianTheme: AppTheme = {
  mode: 'dark',
  preset: 'obsidian',
  colors: {
    background: '#09090B',
    surface: '#121216',
    surfaceElevated: '#1A1A20',
    border: '#27272A',
    textPrimary: '#FAFAFA',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    primary: '#10B981',
    primarySoft: 'rgba(16, 185, 129, 0.14)',
    primaryText: '#052E16',
    danger: '#EF4444',
    dangerSoft: 'rgba(239, 68, 68, 0.14)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    info: '#38BDF8',
    infoSoft: 'rgba(56, 189, 248, 0.14)',
    tabBar: '#0C0C0F',
    tabBarBorder: '#27272A',
    inputBg: '#0E0E12',
  },
  ...sharedLayout,
};

export const GraphiteTheme: AppTheme = {
  mode: 'dark',
  preset: 'graphite',
  colors: {
    background: '#111315',
    surface: '#1A1D21',
    surfaceElevated: '#22262B',
    border: '#2E333A',
    textPrimary: '#F4F4F5',
    textSecondary: '#9CA3AF',
    textMuted: '#6B7280',
    primary: '#10B981',
    primarySoft: 'rgba(16, 185, 129, 0.14)',
    primaryText: '#052E16',
    danger: '#EF4444',
    dangerSoft: 'rgba(239, 68, 68, 0.14)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    info: '#38BDF8',
    infoSoft: 'rgba(56, 189, 248, 0.14)',
    tabBar: '#14171A',
    tabBarBorder: '#2E333A',
    inputBg: '#131619',
  },
  ...sharedLayout,
};

export const ForestTheme: AppTheme = {
  mode: 'dark',
  preset: 'forest',
  colors: {
    background: '#07110E',
    surface: '#0D1C17',
    surfaceElevated: '#132821',
    border: '#1D3B31',
    textPrimary: '#ECFDF5',
    textSecondary: '#A7F3D0',
    textMuted: '#6EE7B7',
    primary: '#10B981',
    primarySoft: 'rgba(16, 185, 129, 0.16)',
    primaryText: '#052E16',
    danger: '#EF4444',
    dangerSoft: 'rgba(239, 68, 68, 0.14)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    info: '#2DD4BF',
    infoSoft: 'rgba(45, 212, 191, 0.14)',
    tabBar: '#091511',
    tabBarBorder: '#1D3B31',
    inputBg: '#0A1713',
  },
  ...sharedLayout,
};

export const LightTheme: AppTheme = {
  mode: 'light',
  preset: 'light',
  colors: {
    background: '#F4F4F5',
    surface: '#FFFFFF',
    surfaceElevated: '#FAFAFA',
    border: '#E4E4E7',
    textPrimary: '#09090B',
    textSecondary: '#52525B',
    textMuted: '#A1A1AA',
    primary: '#059669',
    primarySoft: 'rgba(5, 150, 105, 0.12)',
    primaryText: '#FFFFFF',
    danger: '#DC2626',
    dangerSoft: 'rgba(220, 38, 38, 0.1)',
    warning: '#D97706',
    warningSoft: 'rgba(217, 119, 6, 0.12)',
    info: '#0284C7',
    infoSoft: 'rgba(2, 132, 199, 0.1)',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E4E4E7',
    inputBg: '#FAFAFA',
  },
  ...sharedLayout,
};

export const DarkTheme = ObsidianTheme;

export const THEMES: Record<ThemePreset, AppTheme> = {
  obsidian: ObsidianTheme,
  graphite: GraphiteTheme,
  forest: ForestTheme,
  light: LightTheme,
};

export const THEME_PRESET_OPTIONS: {
  id: ThemePreset;
  label: string;
  swatch: string;
}[] = [
  { id: 'obsidian', label: 'Obsidian Dark', swatch: '#09090B' },
  { id: 'light', label: 'Pure White', swatch: '#FFFFFF' },
  { id: 'graphite', label: 'Graphite Slate', swatch: '#1A1D21' },
  { id: 'forest', label: 'Midnight Forest', swatch: '#0D1C17' },
];
