import React from 'react';
import { StyleSheet, View, useWindowDimensions, type ViewProps } from 'react-native';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isSmallPhone: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  horizontalPadding: number;
  contentMaxWidth: number;
}

/**
 * Provides reactive viewport breakpoints and layout metrics for phones,
 * tablets, and desktop browsers.
 */
export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isSmallPhone = width < 380;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  return {
    width,
    height,
    isSmallPhone,
    isMobile,
    isTablet,
    isDesktop,
    horizontalPadding: isSmallPhone ? 12 : isMobile ? 16 : 24,
    contentMaxWidth: isDesktop ? 900 : 760,
  };
}

interface ResponsiveContainerProps extends ViewProps {
  maxWidth?: number;
}

/**
 * Centers content cleanly on tablets and desktop browsers while remaining
 * full-width on mobile phones.
 */
export function ResponsiveContainer({
  children,
  maxWidth,
  style,
  ...rest
}: ResponsiveContainerProps) {
  const { contentMaxWidth } = useResponsive();
  return (
    <View style={[styles.container, { maxWidth: maxWidth ?? contentMaxWidth }, style]} {...rest}>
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
