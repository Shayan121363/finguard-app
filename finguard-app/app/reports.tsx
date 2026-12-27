import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { IncomeExpenseBarChart } from '../src/components/Charts';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { useAuth } from '../src/context/AuthContext';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import {
  exportFinancialSummaryToPDF,
  exportTransactionsToCSV,
} from '../src/services/exportService';
import { computeFinancialSummary } from '../src/services/insightsEngine';
import { formatCurrency } from '../src/utils/formatters';

export default function ReportsScreen() {
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { transactions, budget, fraudAlerts } = useFinance();
  const { horizontalPadding } = useResponsive();
  const [exporting, setExporting] = useState(false);

  const currency = profile?.currency || 'USD';
  const openAlerts = useMemo(() => fraudAlerts.filter((a) => a.status === 'open'), [fraudAlerts]);
  const summary = useMemo(
    () => computeFinancialSummary(transactions, budget, openAlerts),
    [transactions, budget, openAlerts]
  );

  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of transactions) {
      if (t.type === 'expense') map[t.category] = (map[t.category] || 0) + t.amount;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  const weeklyChart = useMemo(() => {
    const now = Date.now();
    const buckets = [
      { label: 'W1', income: 0, expense: 0 },
      { label: 'W2', income: 0, expense: 0 },
      { label: 'W3', income: 0, expense: 0 },
      { label: 'W4', income: 0, expense: 0 },
    ];
    for (const t of transactions) {
      const daysAgo = Math.floor((now - new Date(t.transaction_date).getTime()) / 86400000);
      if (daysAgo >= 0 && daysAgo < 28) {
        const idx = Math.min(3, Math.floor(daysAgo / 7));
        const bucket = buckets[3 - idx];
        if (t.type === 'income') bucket.income += t.amount;
        else bucket.expense += t.amount;
      }
    }
    return buckets;
  }, [transactions]);

  const handleCsv = async () => {
    setExporting(true);
    try {
      await exportTransactionsToCSV(transactions, currency);
    } catch (e: any) {
      Alert.alert('CSV Export Failed', e?.message || 'Unable to export CSV');
    } finally {
      setExporting(false);
    }
  };

  const handlePdf = async () => {
    setExporting(true);
    try {
      await exportFinancialSummaryToPDF(transactions, summary, currency);
    } catch (e: any) {
      Alert.alert('PDF Export Failed', e?.message || 'Unable to export PDF');
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
      <Card style={styles.card}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Weekly Income vs. Spending
        </Text>
        <IncomeExpenseBarChart data={weeklyChart} />
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Category Breakdown
        </Text>
        {categoryTotals.map(([cat, amt]) => (
          <View key={cat} style={styles.catRow}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13, flex: 1, paddingRight: 8 }}>
              {cat}
            </Text>
            <Text style={{ color: theme.colors.textPrimary, fontWeight: '700', fontSize: 13, flexShrink: 0 }}>
              {formatCurrency(amt, currency)}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Export Reports</Text>
        <View style={{ gap: 10, marginTop: 6 }}>
          <Button
            testID="export-csv-btn"
            title="Export Transactions as CSV"
            loading={exporting}
            onPress={handleCsv}
          />
          <Button
            testID="export-pdf-btn"
            title="Export Financial Summary as PDF"
            variant="secondary"
            loading={exporting}
            onPress={handlePdf}
          />
        </View>
      </Card>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  card: { marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
});
