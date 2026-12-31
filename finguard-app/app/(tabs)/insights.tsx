import { useRouter } from 'expo-router';
import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { StateView } from '../../src/components/StateView';
import { useFinance } from '../../src/context/FinanceContext';
import { useTheme } from '../../src/context/ThemeContext';
import { fetchInsightsViaBackend, isBackendApiConfigured } from '../../src/services/backendApi';
import { FRAUD_DISCLAIMER } from '../../src/services/fraudEngine';
import { generateLocalInsights } from '../../src/services/insightsEngine';

export default function InsightsScreen() {
  const { theme } = useTheme();
  const { transactions, budget, fraudAlerts } = useFinance();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const openAlerts = useMemo(
    () => fraudAlerts.filter((a) => a.status === 'open'),
    [fraudAlerts]
  );

  const localInsights = useMemo(
    () => generateLocalInsights(transactions, budget, openAlerts),
    [transactions, budget, openAlerts]
  );
  const [insights, setInsights] = useState(localInsights);

  useEffect(() => {
    setInsights(localInsights);
    if (!isBackendApiConfigured) return;
    let active = true;
    fetchInsightsViaBackend(transactions, budget, openAlerts).then((res) => {
      if (active && Array.isArray(res.insights)) {
        setInsights(res.insights);
      }
    });
    return () => {
      active = false;
    };
  }, [localInsights, transactions, budget, openAlerts]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
      {/* AI Financial Insights */}
      <View style={styles.sectionHeader}>
        <Sparkles size={18} color={theme.colors.primary} />
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          AI Financial Insights (Local Engine)
        </Text>
      </View>

      {insights.map((item) => {
        const toneColor =
          item.tone === 'positive'
            ? theme.colors.primary
            : item.tone === 'warning'
              ? theme.colors.warning
              : theme.colors.info;
        return (
          <Card key={item.id} style={styles.card}>
            <View style={styles.insightHeader}>
              <Text style={[styles.insightTitle, { color: theme.colors.textPrimary }]}>
                {item.title}
              </Text>
              {item.metric && (
                <View style={[styles.pill, { backgroundColor: `${toneColor}22` }]}>
                  <Text style={{ color: toneColor, fontSize: 12, fontWeight: '800' }}>
                    {item.metric}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.insightMsg, { color: theme.colors.textSecondary }]}>
              {item.message}
            </Text>
          </Card>
        );
      })}

      {/* Smart Fraud Detection Alerts */}
      <View style={[styles.sectionHeader, { marginTop: 14 }]}>
        <AlertTriangle size={18} color={theme.colors.danger} />
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Smart Fraud & Anomaly Alerts
        </Text>
      </View>

      {fraudAlerts.length === 0 ? (
        <Card>
          <StateView
            type="empty"
            title="No anomaly alerts"
            message="All recent transactions match your normal spending patterns."
          />
        </Card>
      ) : (
        fraudAlerts.map((alert) => {
          const isHigh = alert.risk_level === 'high';
          const badgeColor = isHigh
            ? theme.colors.danger
            : alert.risk_level === 'medium'
              ? theme.colors.warning
              : theme.colors.info;

          return (
            <Pressable
              key={alert.id}
              testID={`fraud-alert-${alert.id}`}
              onPress={() =>
                router.push({ pathname: '/fraud-detail', params: { alertId: alert.id } })
              }
            >
              <Card style={styles.card}>
                <View style={styles.insightHeader}>
                  <View style={[styles.pill, { backgroundColor: `${badgeColor}22` }]}>
                    <Text style={{ color: badgeColor, fontSize: 11, fontWeight: '800' }}>
                      {alert.risk_level.toUpperCase()} RISK • {alert.status.toUpperCase()}
                    </Text>
                  </View>
                  {alert.status === 'dismissed' && (
                    <CheckCircle2 size={16} color={theme.colors.primary} />
                  )}
                </View>
                <Text style={[styles.ruleText, { color: theme.colors.textPrimary }]}>
                  {alert.rule_triggered}
                </Text>
                <Text style={[styles.insightMsg, { color: theme.colors.textSecondary }]}>
                  {alert.reason}
                </Text>
              </Card>
            </Pressable>
          );
        })
      )}

      <Card style={[styles.disclaimerCard, { backgroundColor: theme.colors.surfaceElevated }]}>
        <Info size={16} color={theme.colors.textMuted} />
        <Text style={[styles.disclaimerText, { color: theme.colors.textMuted }]}>
          {FRAUD_DISCLAIMER}
        </Text>
      </Card>

      <Button
        title="Open Analytics & Export Reports"
        variant="secondary"
        onPress={() => router.push('/reports')}
        style={{ marginTop: 8 }}
      />
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', flex: 1, flexShrink: 1 },
  card: { marginBottom: 10 },
  insightHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  insightTitle: { fontSize: 15, fontWeight: '700', flex: 1, minWidth: 150 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  insightMsg: { fontSize: 13, lineHeight: 19 },
  ruleText: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  disclaimerCard: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8 },
  disclaimerText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
