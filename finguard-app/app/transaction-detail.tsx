import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { StateView } from '../src/components/StateView';
import { useAuth } from '../src/context/AuthContext';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import { formatCurrency, formatShortDate } from '../src/utils/formatters';

export default function TransactionDetailScreen() {
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { transactions, deleteTransaction } = useFinance();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const tx = transactions.find((t) => t.id === id);
  const currency = profile?.currency || 'USD';

  if (!tx) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StateView
          type="empty"
          title="Transaction not found"
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete Transaction', `Delete ${tx.merchant}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction(tx.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer maxWidth={560}>
      <Card elevated>
        <Text style={[styles.merchant, { color: theme.colors.textPrimary }]}>{tx.merchant}</Text>
        <Text
          style={[
            styles.amount,
            { color: tx.type === 'income' ? theme.colors.primary : theme.colors.danger },
          ]}
        >
          {tx.type === 'income' ? '+' : '-'}
          {formatCurrency(tx.amount, currency)}
        </Text>

        <View style={styles.metaGroup}>
          <Text style={[styles.metaRow, { color: theme.colors.textSecondary }]}>
            Type: <Text style={{ color: theme.colors.textPrimary }}>{tx.type.toUpperCase()}</Text>
          </Text>
          <Text style={[styles.metaRow, { color: theme.colors.textSecondary }]}>
            Category: <Text style={{ color: theme.colors.textPrimary }}>{tx.category}</Text>
          </Text>
          <Text style={[styles.metaRow, { color: theme.colors.textSecondary }]}>
            Date:{' '}
            <Text style={{ color: theme.colors.textPrimary }}>
              {formatShortDate(tx.transaction_date)}
            </Text>
          </Text>
          <Text style={[styles.metaRow, { color: theme.colors.textSecondary }]}>
            Notes:{' '}
            <Text style={{ color: theme.colors.textPrimary }}>{tx.description || '—'}</Text>
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            testID="tx-detail-edit-btn"
            title="Edit Transaction"
            variant="secondary"
            onPress={() => router.push({ pathname: '/transaction-form', params: { id: tx.id } })}
          />
          <Button
            testID="tx-detail-delete-btn"
            title="Delete Transaction"
            variant="danger"
            onPress={handleDelete}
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
  merchant: { fontSize: 20, fontWeight: '800' },
  amount: { fontSize: 30, fontWeight: '800', marginTop: 6, marginBottom: 16 },
  metaGroup: { gap: 8, marginBottom: 20 },
  metaRow: { fontSize: 14, fontWeight: '600' },
  actions: { gap: 10 },
});
