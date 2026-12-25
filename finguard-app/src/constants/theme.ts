export type ThemeMode = 'dark' | 'light';

export interface AppTheme {
  mode: ThemeMode;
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

export const DarkTheme: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#0A1120',
    surface: '#111C33',
    surfaceElevated: '#182644',
    border: '#1E2D4D',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    primary: '#10B981',
    primarySoft: 'rgba(16, 185, 129, 0.14)',
    primaryText: '#052E16',
    danger: '#EF4444',
    dangerSoft: 'rgba(239, 68, 68, 0.14)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
    info: '#38BDF8',
    infoSoft: 'rgba(56, 189, 248, 0.14)',
    tabBar: '#0D1629',
    tabBarBorder: '#1E2D4D',
    inputBg: '#0E172A',
  },
  ...sharedLayout,
};

export const LightTheme: AppTheme = {
  mode: 'light',
  colors: {
    background: '#F1F5F9',
    surface: '#FFFFFF',
    surfaceElevated: '#F8FAFC',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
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
    tabBarBorder: '#E2E8F0',
    inputBg: '#F8FAFC',
  },
  ...sharedLayout,
};
