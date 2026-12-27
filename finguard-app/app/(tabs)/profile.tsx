import { useRouter } from 'expo-router';
import { Bell, FileSpreadsheet, LogOut, Settings, Shield } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { profile, isDemoMode, signOut } = useAuth();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const items = [
    {
      title: 'Notifications',
      subtitle: 'Budget warnings, fraud alerts & goal updates',
      icon: Bell,
      route: '/notifications',
      testID: 'profile-notifications-item',
    },
    {
      title: 'Reports & Export',
      subtitle: 'Weekly/monthly analytics, CSV & PDF export',
      icon: FileSpreadsheet,
      route: '/reports',
      testID: 'profile-reports-item',
    },
    {
      title: 'Settings & Preferences',
      subtitle: 'Theme, currency, privacy & profile',
      icon: Settings,
      route: '/settings',
      testID: 'profile-settings-item',
    },
  ] as const;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
      <Card elevated style={styles.profileCard}>
        <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}>
          <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
            {(profile?.full_name || 'F')[0].toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.name, { color: theme.colors.textPrimary }]}>
          {profile?.full_name || 'FinGuard User'}
        </Text>
        <Text style={[styles.email, { color: theme.colors.textSecondary }]}>
          {profile?.email || ''}
        </Text>
        {isDemoMode && (
          <View style={[styles.demoPill, { backgroundColor: theme.colors.infoSoft }]}>
            <Shield size={13} color={theme.colors.info} />
            <Text style={{ color: theme.colors.info, fontSize: 11, fontWeight: '700' }}>
              Simulated Demo Mode Active
            </Text>
          </View>
        )}
      </Card>

      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Pressable
            key={item.title}
            testID={item.testID}
            onPress={() => router.push(item.route)}
          >
            <Card style={styles.menuCard}>
              <View style={styles.menuRow}>
                <View style={[styles.iconWrap, { backgroundColor: theme.colors.primarySoft }]}>
                  <Icon size={20} color={theme.colors.primary} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.menuTitle, { color: theme.colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.menuSub, { color: theme.colors.textSecondary }]}>
                    {item.subtitle}
                  </Text>
                </View>
              </View>
            </Card>
          </Pressable>
        );
      })}

      <Button
        testID="profile-logout-btn"
        title="Sign Out"
        variant="danger"
        onPress={signOut}
        style={{ marginTop: 12 }}
      />
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  profileCard: { alignItems: 'center', marginBottom: 16 },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 26, fontWeight: '800' },
  name: { fontSize: 18, fontWeight: '800' },
  email: { fontSize: 13, marginTop: 2 },
  demoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 10,
  },
  menuCard: { marginBottom: 10 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTitle: { fontSize: 15, fontWeight: '700' },
  menuSub: { fontSize: 12, marginTop: 2 },
});
