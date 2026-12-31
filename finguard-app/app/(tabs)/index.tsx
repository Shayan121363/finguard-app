import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  FileSpreadsheet,
  Moon,
  PieChart,
  Plus,
  Sparkles,
  Sun,
  TrendingUp,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { CategoryBadge } from '../../src/components/CategoryBadge';
import { HealthScoreRing, IncomeExpenseBarChart } from '../../src/components/Charts';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { StateView } from '../../src/components/StateView';
import { useAuth } from '../../src/context/AuthContext';
import { useFinance } from '../../src/context/FinanceContext';
import { useTheme } from '../../src/context/ThemeContext';
import { computeFinancialSummary } from '../../src/services/insightsEngine';
import { formatCurrency, formatShortDate } from '../../src/utils/formatters';

export default function HomeDashboardScreen() {
  const { theme, mode, toggleTheme } = useTheme();
  const { profile } = useAuth();
  const { transactions, budget, goals, fraudAlerts, notifications, loading, error, refreshAll } =
    useFinance();
  const router = useRouter();
  const { isSmallPhone, horizontalPadding } = useResponsive();

  const currency = profile?.currency || 'USD';
  const hidden = profile?.privacy_hide_balances || false;
  const openAlerts = useMemo(
    () => fraudAlerts.filter((a) => a.status === 'open'),
    [fraudAlerts]
  );
  const unreadNotifs = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const summary = useMemo(
    () => computeFinancialSummary(transactions, budget, openAlerts),
    [transactions, budget, openAlerts]
  );

  const totalInGoals = useMemo(
    () => goals.reduce((sum, g) => sum + g.current_amount, 0),
    [goals]
  );
  const availableBalance = summary.totalBalance - totalInGoals;

  const chartData = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    for (const t of transactions) {
      const m = t.transaction_date.slice(0, 7);
      if (!map[m]) map[m] = { income: 0, expense: 0 };
      if (t.type === 'income') map[m].income += t.amount;
      else map[m].expense += t.amount;
    }
    return Object.keys(map)
      .sort()
      .slice(-4)
      .map((k) => ({ label: k.slice(5), ...map[k] }));
  }, [transactions]);

  if (loading && transactions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
        <StateView type="loading" title="Loading your FinGuard dashboard..." />
      </SafeAreaView>
    );
  }

  if (error && transactions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
        <StateView
          type="error"
          title="Could not load financial data"
          message={error}
          actionLabel="Retry"
          onAction={refreshAll}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingHorizontal: horizontalPadding }]}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} />}
      >
        <ResponsiveContainer>
        {/* Top Greeting Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerGreeting}>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
              Welcome back,
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.userName,
                { color: theme.colors.textPrimary, fontSize: isSmallPhone ? 18 : 20 },
              ]}
            >
              {profile?.full_name || 'FinGuard User'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              testID="home-theme-toggle-btn"
              onPress={toggleTheme}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}
            >
              {mode === 'dark' ? (
                <Sun size={19} color={theme.colors.warning} />
              ) : (
                <Moon size={19} color={theme.colors.textPrimary} />
              )}
            </Pressable>
            <Pressable
              testID="home-notifications-btn"
              onPress={() => router.push('/notifications')}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}
            >
              <Bell size={20} color={theme.colors.textPrimary} />
              {unreadNotifs > 0 && (
                <View style={[styles.badgeDot, { backgroundColor: theme.colors.danger }]} />
              )}
            </Pressable>
            <Pressable
              testID="home-add-tx-btn"
              onPress={() => router.push('/transaction-form')}
              style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Plus size={20} color={theme.colors.primaryText} />
            </Pressable>
          </View>
        </View>

        {/* Total Balance & Health Score Hero Card */}
        <Card variant="hero" style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <View style={{ flex: 1, minWidth: 160 }}>
              <Text style={[styles.cardLabel, { color: theme.colors.textSecondary }]}>
                Total Balance
              </Text>
              <Text
                testID="home-total-balance"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.balanceValue,
                  { color: theme.colors.textPrimary, fontSize: isSmallPhone ? 26 : 32 },
                ]}
              >
                {formatCurrency(summary.totalBalance, currency, hidden)}
              </Text>
              <Text style={[styles.savingsHint, { color: theme.colors.primary }]}>
                Savings Rate: {summary.savingsRate.toFixed(1)}% this month
              </Text>
              {totalInGoals > 0 && (
                <Text style={[styles.availableHint, { color: theme.colors.textSecondary }]}>
                  Available: {formatCurrency(availableBalance, currency, hidden)} • In Goals:{' '}
                  {formatCurrency(totalInGoals, currency, hidden)}
                </Text>
              )}
            </View>
            <HealthScoreRing
              score={summary.healthScore}
              label={summary.healthLabel}
              size={isSmallPhone ? 58 : 66}
            />
          </View>

          <View style={[styles.metricsRow, { borderTopColor: theme.colors.border }]}>
            <View style={[styles.metricItem, { backgroundColor: theme.colors.inputBg }]}>
              <View style={styles.metricLabelRow}>
                <ArrowDownLeft size={14} color={theme.colors.primary} />
                <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                  Income
                </Text>
              </View>
              <Text
                testID="home-monthly-income"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.metricValue, { color: theme.colors.primary }]}
              >
                {formatCurrency(summary.monthlyIncome, currency, hidden)}
              </Text>
            </View>

            <View style={[styles.metricItem, { backgroundColor: theme.colors.inputBg }]}>
              <View style={styles.metricLabelRow}>
                <ArrowUpRight size={14} color={theme.colors.danger} />
                <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                  Expenses
                </Text>
              </View>
              <Text
                testID="home-monthly-expenses"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.metricValue, { color: theme.colors.danger }]}
              >
                {formatCurrency(summary.monthlyExpenses, currency, hidden)}
              </Text>
            </View>

            <View style={[styles.metricItem, { backgroundColor: theme.colors.inputBg }]}>
              <View style={styles.metricLabelRow}>
                <TrendingUp size={14} color={theme.colors.info} />
                <Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>
                  Net
                </Text>
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.metricValue, { color: theme.colors.textPrimary }]}
              >
                {formatCurrency(summary.monthlySavings, currency, hidden)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Quick Actions Bar */}
        <View style={styles.quickGrid}>
          {[
            {
              label: 'Add Entry',
              icon: Plus,
              color: theme.colors.primary,
              onPress: () => router.push('/transaction-form'),
            },
            {
              label: 'AI Insights',
              icon: Sparkles,
              color: theme.colors.info,
              onPress: () => router.push('/(tabs)/insights'),
            },
            {
              label: 'Budgets',
              icon: PieChart,
              color: theme.colors.warning,
              onPress: () => router.push('/(tabs)/budgets'),
            },
            {
              label: 'Reports',
              icon: FileSpreadsheet,
              color: '#A855F7',
              onPress: () => router.push('/reports'),
            },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <Pressable
                key={qa.label}
                onPress={qa.onPress}
                style={({ pressed }) => [
                  styles.quickTile,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View style={[styles.quickIconWell, { backgroundColor: `${qa.color}1E` }]}>
                  <Icon size={18} color={qa.color} />
                </View>
                <Text
                  numberOfLines={1}
                  style={[styles.quickLabel, { color: theme.colors.textPrimary }]}
                >
                  {qa.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Suspicious Transaction Alert Banner */}
        {openAlerts.length > 0 && (
          <Pressable
            testID="home-fraud-banner"
            onPress={() =>
              router.push({
                pathname: '/fraud-detail',
                params: { alertId: openAlerts[0].id },
              })
            }
          >
            <Card
              style={[
                styles.alertBanner,
                {
                  backgroundColor: theme.colors.dangerSoft,
                  borderColor: theme.colors.danger,
                },
              ]}
            >
              <AlertTriangle size={22} color={theme.colors.danger} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertTitle, { color: theme.colors.danger }]}>
                  {openAlerts.length} Suspicious Activity Alert{openAlerts.length > 1 ? 's' : ''}
                </Text>
                <Text
                  numberOfLines={2}
                  style={[styles.alertDesc, { color: theme.colors.textPrimary }]}
                >
                  {openAlerts[0].reason}
                </Text>
              </View>
            </Card>
          </Pressable>
        )}

        {/* Income vs Expenses Chart */}
        <Card style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Income vs. Expenses
          </Text>
          {chartData.length > 0 ? (
            <IncomeExpenseBarChart data={chartData} />
          ) : (
            <StateView type="empty" title="No chart data yet" />
          )}
        </Card>

        {/* Recent Transactions */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Recent Transactions
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 13 }}>
              See All
            </Text>
          </Pressable>
        </View>

        {transactions.length === 0 ? (
          <Card>
            <StateView
              type="empty"
              title="No transactions yet"
              message="Add your first income or expense to unlock analytics and anomaly monitoring."
              actionLabel="Add First Transaction"
              onAction={() => router.push('/transaction-form')}
            />
          </Card>
        ) : (
          transactions.slice(0, 5).map((tx) => (
            <Pressable
              key={tx.id}
              onPress={() =>
                router.push({ pathname: '/transaction-detail', params: { id: tx.id } })
              }
            >
              <Card style={styles.txCard}>
                <View style={styles.txRow}>
                  <CategoryBadge category={tx.category} size={40} />
                  <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                    <View style={styles.txTitleRow}>
                      <Text
                        numberOfLines={1}
                        style={[styles.txMerchant, { color: theme.colors.textPrimary }]}
                      >
                        {tx.merchant}
                      </Text>
                      {tx.is_flagged && (
                        <View
                          style={[styles.flagBadge, { backgroundColor: theme.colors.dangerSoft }]}
                        >
                          <Text style={{ color: theme.colors.danger, fontSize: 10, fontWeight: '800' }}>
                            FLAGGED
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[styles.txMeta, { color: theme.colors.textSecondary }]}
                    >
                      {tx.category} • {formatShortDate(tx.transaction_date)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.txAmount,
                      {
                        color:
                          tx.type === 'income' ? theme.colors.primary : theme.colors.textPrimary,
                      },
                    ]}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, currency, hidden)}
                  </Text>
                </View>
              </Card>
            </Pressable>
          ))
        )}

        <Button
          testID="home-reports-btn"
          title="View Full Reports & Export CSV / PDF"
          variant="secondary"
          icon={<FileSpreadsheet size={16} color={theme.colors.textPrimary} />}
          onPress={() => router.push('/reports')}
          style={{ marginTop: 8 }}
        />
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingTop: 16, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  headerGreeting: { flex: 1, minWidth: 0 },
  greeting: { fontSize: 13, fontWeight: '500' },
  userName: { fontSize: 20, fontWeight: '800' },
  headerActions: { flexDirection: 'row', gap: 10, flexShrink: 0 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCard: { marginBottom: 14 },
  balanceTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  cardLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 },
  balanceValue: { fontSize: 32, fontWeight: '800', marginTop: 4 },
  savingsHint: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  availableHint: { fontSize: 12, fontWeight: '600', marginTop: 3 },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  metricItem: {
    flex: 1,
    minWidth: 88,
    padding: 10,
    borderRadius: 12,
  },
  metricLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metricLabel: { fontSize: 11, fontWeight: '600' },
  metricValue: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  quickTile: {
    flex: 1,
    minWidth: 72,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
  },
  quickIconWell: {
    width: 36,
    height: 36,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickLabel: { fontSize: 12, fontWeight: '700' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  alertTitle: { fontSize: 14, fontWeight: '800' },
  alertDesc: { fontSize: 12, marginTop: 2 },
  sectionCard: { marginBottom: 16 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  txCard: { marginBottom: 10 },
  txRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  txTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  txMerchant: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  flagBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  txMeta: { fontSize: 12, marginTop: 3 },
  txAmount: { fontSize: 15, fontWeight: '800', flexShrink: 0 },
});
