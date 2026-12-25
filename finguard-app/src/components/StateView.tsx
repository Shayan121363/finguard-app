import { AlertTriangle, Inbox } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Button } from './Button';

interface StateViewProps {
  type: 'loading' | 'empty' | 'error';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({
  type,
  title,
  message,
  actionLabel,
  onAction,
}: StateViewProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {type === 'loading' ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : type === 'error' ? (
        <AlertTriangle size={36} color={theme.colors.danger} />
      ) : (
        <Inbox size={36} color={theme.colors.textMuted} />
      )}
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: theme.colors.textSecondary }]}>{message}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="secondary"
          style={styles.btn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 19,
  },
  btn: {
    marginTop: 16,
  },
});
