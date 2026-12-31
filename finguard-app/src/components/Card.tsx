import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface CardProps extends ViewProps {
  elevated?: boolean;
  variant?: 'default' | 'elevated' | 'hero';
}

export function Card({
  children,
  style,
  elevated = false,
  variant,
  ...rest
}: CardProps) {
  const { theme } = useTheme();
  const resolvedVariant = variant ?? (elevated ? 'elevated' : 'default');

  const backgroundColor =
    resolvedVariant === 'hero'
      ? theme.mode === 'dark'
        ? theme.colors.surfaceElevated
        : '#FFFFFF'
      : resolvedVariant === 'elevated'
        ? theme.colors.surfaceElevated
        : theme.colors.surface;

  const borderColor =
    resolvedVariant === 'hero'
      ? theme.mode === 'dark'
        ? 'rgba(16, 185, 129, 0.32)'
        : 'rgba(5, 150, 105, 0.28)'
      : theme.colors.border;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor,
          borderColor,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
        },
        resolvedVariant === 'hero' && styles.heroShadow,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 3,
  },
  heroShadow: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 5,
  },
});
