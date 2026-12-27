import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { InputField } from '../src/components/InputField';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { CURRENCIES, type CurrencyCode } from '../src/constants/categories';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';

export default function SettingsScreen() {
  const { theme, mode, toggleTheme } = useTheme();
  const { profile, updateProfile, signOut } = useAuth();
  const { horizontalPadding } = useResponsive();
  const [name, setName] = useState(profile?.full_name || '');

  const handleSaveName = async () => {
    if (name.trim().length < 2) {
      Alert.alert('Invalid Name', 'Name must be at least 2 characters.');
      return;
    }
    await updateProfile({ full_name: name.trim() });
    Alert.alert('Saved', 'Profile updated.');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Profile</Text>
        <InputField label="Full Name" value={name} onChangeText={setName} />
        <Button title="Save Profile" onPress={handleSaveName} />
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Appearance</Text>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: theme.colors.textPrimary }]}>
            Dark Navy Mode
          </Text>
          <Switch
            testID="settings-theme-switch"
            value={mode === 'dark'}
            onValueChange={() => {
              toggleTheme();
              updateProfile({ theme_preference: mode === 'dark' ? 'light' : 'dark' });
            }}
          />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Currency</Text>
        <View style={styles.currencyRow}>
          {CURRENCIES.map((c) => (
            <Pressable
              key={c.code}
              onPress={() => updateProfile({ currency: c.code as CurrencyCode })}
              style={[
                styles.currChip,
                {
                  backgroundColor:
                    profile?.currency === c.code
                      ? theme.colors.primarySoft
                      : theme.colors.inputBg,
                  borderColor:
                    profile?.currency === c.code ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    profile?.currency === c.code ? theme.colors.primary : theme.colors.textSecondary,
                  fontWeight: '700',
                  fontSize: 12,
                }}
              >
                {c.code}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Privacy & Notifications
        </Text>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: theme.colors.textPrimary }]}>
            Hide Dashboard Balances
          </Text>
          <Switch
            testID="settings-privacy-switch"
            value={Boolean(profile?.privacy_hide_balances)}
            onValueChange={(val) => updateProfile({ privacy_hide_balances: val })}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={[styles.switchLabel, { color: theme.colors.textPrimary }]}>
            Fraud & Budget Alerts
          </Text>
          <Switch
            value={Boolean(profile?.notification_prefs?.fraud_alerts ?? true)}
            onValueChange={(val) =>
              updateProfile({
                notification_prefs: {
                  ...(profile?.notification_prefs || {
                    budget_alerts: true,
                    fraud_alerts: true,
                    goal_updates: true,
                    monthly_summary: true,
                  }),
                  fraud_alerts: val,
                  budget_alerts: val,
                },
              })
            }
          />
        </View>
      </Card>

      <Button testID="settings-logout-btn" title="Sign Out" variant="danger" onPress={signOut} />
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  card: { marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  switchLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  currencyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  currChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
});
