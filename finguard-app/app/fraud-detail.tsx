import { useLocalSearchParams, useRouter } from 'expo-router';
import { ShieldAlert } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { StateView } from '../src/components/StateView';
import { useAuth } from '../src/context/AuthContext';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import { FRAUD_DISCLAIMER } from '../src/services/fraudEngine';
import { formatCurrency, formatShortDate } from '../src/utils/formatters';

export default function FraudDetailScreen() {
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { fraudAlerts, transactions, updateAlertStatus } = useFinance();
  const { alertId } = useLocalSearchParams<{ alertId: string }>();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const alert = fraudAlerts.find((a) => a.id === alertId);
  const tx = alert ? transactions.find((t) => t.id === alert.transaction_id) : undefined;
  const currency = profile?.currency || 'USD';

  if (!alert) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StateView type="empty" title="Alert not found" actionLabel="Back" onAction={() => router.back()} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer maxWidth={600}>
      <Card elevated>
        <View style={styles.header}>
          <ShieldAlert size={28} color={theme.colors.danger} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.risk, { color: theme.colors.danger }]}>
              {alert.risk_level.toUpperCase()} RISK • {alert.status.toUpperCase()}
            </Text>
            <Text style={[styles.rule, { color: theme.colors.textPrimary }]}>
              {alert.rule_triggered}
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
          Reason for Alert
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.textPrimary }]}>{alert.reason}</Text>

        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
          Recommended Action
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.textPrimary }]}>
          {alert.recommended_action}
        </Text>

        {tx && (
          <View style={[styles.txBox, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border }]}>
            <Text style={[styles.txTitle, { color: theme.colors.textPrimary }]}>
              Linked Transaction: {tx.merchant}
            </Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
              {formatCurrency(tx.amount, currency)} • {tx.category} • {formatShortDate(tx.transaction_date)}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <Button
            testID="fraud-mark-safe-btn"
            title="Mark as Safe (Dismiss)"
            onPress={async () => {
              await updateAlertStatus(alert.id, 'dismissed');
              router.back();
            }}
          />
          <Button
            testID="fraud-confirm-btn"
            title="Confirm Suspicious"
            variant="danger"
            onPress={async () => {
              await updateAlertStatus(alert.id, 'confirmed');
              router.back();
            }}
          />
        </View>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12, lineHeight: 18 }}>
          {FRAUD_DISCLAIMER}
        </Text>
      </Card>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  risk: { fontSize: 12, fontWeight: '800' },
  rule: { fontSize: 17, fontWeight: '800', marginTop: 2 },
  sectionLabel: { fontSize: 12, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  bodyText: { fontSize: 14, lineHeight: 20 },
  txBox: { padding: 12, borderRadius: 12, borderWidth: 1, marginTop: 16, gap: 4 },
  txTitle: { fontSize: 14, fontWeight: '700' },
  actions: { gap: 10, marginTop: 20 },
});
