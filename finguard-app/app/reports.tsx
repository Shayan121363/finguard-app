import { CheckCircle2, Download, FileText } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { getCategoryColor } from '../src/components/CategoryBadge';
import { CategoryDonutChart, IncomeExpenseBarChart } from '../src/components/Charts';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { useAuth } from '../src/context/AuthContext';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import {
  exportFinancialSummaryToPDF,
  exportTransactionsToCSV,
} from '../src/services/exportService';
import { computeFinancialSummary } from '../src/services/insightsEngine';
import { clamp, formatCurrency } from '../src/utils/formatters';

export default function ReportsScreen() {
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { transactions, budget, fraudAlerts } = useFinance();
  const { horizontalPadding } = useResponsive();
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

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

  const totalExpenses = useMemo(
    () => categoryTotals.reduce((s, [, amt]) => s + amt, 0),
    [categoryTotals]
  );

  const donutData = useMemo(
    () =>
      categoryTotals.slice(0, 6).map(([cat, amt]) => ({
        label: cat,
        value: amt,
        color: getCategoryColor(cat),
      })),
    [categoryTotals]
  );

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
    setExporting('csv');
    setExportStatus(null);
    try {
      const msg = await exportTransactionsToCSV(transactions, currency);
      setExportStatus(msg);
    } catch (e: any) {
      Alert.alert('CSV Export Failed', e?.message || 'Unable to export CSV');
    } finally {
      setExporting(null);
    }
  };

  const handlePdf = async () => {
    setExporting('pdf');
    setExportStatus(null);
    try {
      const msg = await exportFinancialSummaryToPDF(transactions, summary, currency);
      setExportStatus(msg);
    } catch (e: any) {
      Alert.alert('PDF Export Failed', e?.message || 'Unable to export PDF');
    } finally {
      setExporting(null);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
        {/* KPI Strip */}
        <View style={styles.kpiRow}>
          <Card variant="hero" style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
              Net Balance
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.kpiVal, { color: theme.colors.textPrimary }]}
            >
              {formatCurrency(summary.totalBalance, currency)}
            </Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
              Savings Rate
            </Text>
            <Text style={[styles.kpiVal, { color: theme.colors.primary }]}>
              {summary.savingsRate.toFixed(1)}%
            </Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
              Health Score
            </Text>
            <Text style={[styles.kpiVal, { color: theme.colors.info }]}>
              {summary.healthScore}/100
            </Text>
          </Card>
        </View>

        <Card style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Weekly Income vs. Spending
          </Text>
          <IncomeExpenseBarChart data={weeklyChart} />
        </Card>

        {donutData.length > 0 && (
          <Card style={styles.card}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              Spending Distribution
            </Text>
            <CategoryDonutChart data={donutData} />
          </Card>
        )}

        <Card style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Category Breakdown
          </Text>
          {categoryTotals.map(([cat, amt]) => {
            const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
            const color = getCategoryColor(cat);
            return (
              <View key={cat} style={styles.catBlock}>
                <View style={styles.catRow}>
                  <Text
                    style={{
                      color: theme.colors.textPrimary,
                      fontSize: 13,
                      fontWeight: '600',
                      flex: 1,
                      paddingRight: 8,
                    }}
                  >
                    {cat}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.textSecondary,
                      fontWeight: '700',
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {formatCurrency(amt, currency)} ({pct}%)
                  </Text>
                </View>
                <View style={[styles.barTrack, { backgroundColor: theme.colors.border }]}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${clamp(pct, 2, 100)}%`, backgroundColor: color },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </Card>

        <Card variant="elevated" style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Export Reports</Text>
          {exportStatus && (
            <View
              testID="export-status-banner"
              style={[
                styles.statusBanner,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <CheckCircle2 size={16} color={theme.colors.primary} />
              <Text style={[styles.statusText, { color: theme.colors.primary }]}>
                {exportStatus}
              </Text>
            </View>
          )}
          <View style={{ gap: 10, marginTop: 6 }}>
            <Button
              testID="export-csv-btn"
              title="Export Transactions as CSV"
              icon={<Download size={16} color={theme.colors.primaryText} />}
              loading={exporting === 'csv'}
              onPress={handleCsv}
            />
            <Button
              testID="export-pdf-btn"
              title="Export Financial Summary as PDF"
              variant="secondary"
              icon={<FileText size={16} color={theme.colors.textPrimary} />}
              loading={exporting === 'pdf'}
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
  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    minWidth: 100,
    padding: 14,
  },
  kpiLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  kpiVal: { fontSize: 18, fontWeight: '800', marginTop: 4 },
  card: { marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  catBlock: { marginBottom: 12 },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  barTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  statusText: { flex: 1, fontSize: 13, fontWeight: '700' },
});
