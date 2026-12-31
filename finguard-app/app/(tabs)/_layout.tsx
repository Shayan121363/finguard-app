import { Tabs } from 'expo-router';
import {
  ArrowLeftRight,
  Home,
  PieChart,
  Sparkles,
  User,
} from 'lucide-react-native';
import React from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../src/components/ResponsiveContainer';
import { useTheme } from '../../src/context/ThemeContext';

export default function TabsLayout() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { isSmallPhone, isTablet, isDesktop } = useResponsive();

  const isWide = isTablet || isDesktop;
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'web' ? 10 : 8);
  const tabBarHeight = (isWide ? 58 : 66) + bottomInset;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
        tabBarHideOnKeyboard: true,
        tabBarAllowFontScaling: false,
        tabBarPosition: 'bottom',
        tabBarLabelPosition: isWide ? 'beside-icon' : 'below-icon',
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.tabBarBorder,
          borderTopWidth: 1,
          height: tabBarHeight,
          paddingBottom: bottomInset,
          paddingTop: 8,
          paddingHorizontal: isSmallPhone ? 2 : isWide ? 24 : 6,
        },
        tabBarItemStyle: {
          minWidth: 0,
          paddingHorizontal: isSmallPhone ? 0 : 4,
          paddingVertical: 2,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: isSmallPhone ? 10 : isWide ? 13 : 11,
          lineHeight: isSmallPhone ? 13 : 15,
          fontWeight: '600',
          marginTop: isWide ? 0 : 2,
          marginBottom: 2,
          marginLeft: isWide ? 6 : 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarButtonTestID: 'tab-home',
          tabBarIcon: ({ color, size }) => (
            <Home size={isSmallPhone ? Math.min(size, 20) : size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: isSmallPhone ? 'Activity' : 'Transactions',
          tabBarButtonTestID: 'tab-transactions',
          tabBarIcon: ({ color, size }) => (
            <ArrowLeftRight size={isSmallPhone ? Math.min(size, 20) : size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarButtonTestID: 'tab-insights',
          tabBarIcon: ({ color, size }) => (
            <Sparkles size={isSmallPhone ? Math.min(size, 20) : size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Budgets',
          tabBarButtonTestID: 'tab-budgets',
          tabBarIcon: ({ color, size }) => (
            <PieChart size={isSmallPhone ? Math.min(size, 20) : size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarButtonTestID: 'tab-profile',
          tabBarIcon: ({ color, size }) => (
            <User size={isSmallPhone ? Math.min(size, 20) : size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
