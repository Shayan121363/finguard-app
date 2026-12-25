import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

interface ResponsiveContainerProps extends ViewProps {
  maxWidth?: number;
}

/**
 * Centers content cleanly on tablets and desktop browsers while remaining
 * full-width on mobile phones.
 */
export function ResponsiveContainer({
  children,
  maxWidth = 760,
  style,
  ...rest
}: ResponsiveContainerProps) {
  return (
    <View style={[styles.container, { maxWidth }, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
});
