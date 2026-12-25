import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { FinanceProvider } from '../src/context/FinanceContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { user, loading, hasSeenOnboarding } = useAuth();
  const { theme, mode } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    SplashScreen.hideAsync().catch(() => {});

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace(hasSeenOnboarding ? '/(auth)/login' : '/(auth)/onboarding');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, loading, hasSeenOnboarding, segments, router]);

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="transaction-form"
          options={{ title: 'Transaction', presentation: 'modal' }}
        />
        <Stack.Screen name="transaction-detail" options={{ title: 'Transaction Details' }} />
        <Stack.Screen name="fraud-detail" options={{ title: 'Anomaly Alert Detail' }} />
        <Stack.Screen
          name="budget-form"
          options={{ title: 'Configure Monthly Budget', presentation: 'modal' }}
        />
        <Stack.Screen
          name="goal-form"
          options={{ title: 'New Savings Goal', presentation: 'modal' }}
        />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="reports" options={{ title: 'Reports & Export' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FinanceProvider>
          <RootNavigator />
        </FinanceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
