import { useRouter } from 'expo-router';
import { Plus, Search } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Card } from '../../src/components/Card';
import { CategoryBadge } from '../../src/components/CategoryBadge';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { StateView } from '../../src/components/StateView';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../src/constants/categories';
import { useAuth } from '../../src/context/AuthContext';
import { useFinance } from '../../src/context/FinanceContext';
import { useTheme } from '../../src/context/ThemeContext';
import { formatCurrency, formatShortDate } from '../../src/utils/formatters';

export default function TransactionsScreen() {
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { transactions, loading } = useFinance();
  const router = useRouter();
  const { width, horizontalPadding, contentMaxWidth } = useResponsive();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateRange, setDateRange] = useState<'all' | '7d' | '30d'>('all');

  const currency = profile?.currency || 'USD';
  const hidden = profile?.privacy_hide_balances || false;

  const categories = useMemo(
    () => ['All', ...EXPENSE_CATEGORIES.map((c) => c.name), ...INCOME_CATEGORIES.map((c) => c.name)],
    []
  );

  const filtered = useMemo(() => {
    const now = Date.now();
    return transactions.filter((t) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.merchant.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q);

      const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;

      let matchesDate = true;
      if (dateRange !== 'all') {
        const days = dateRange === '7d' ? 7 : 30;
        const diffDays = (now - new Date(t.transaction_date).getTime()) / (1000 * 60 * 60 * 24);
        matchesDate = diffDays <= days;
      }

      return matchesQuery && matchesCat && matchesDate;
    });
  }, [transactions, query, selectedCategory, dateRange]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search Bar */}
      <ResponsiveContainer style={[styles.topControls, { paddingHorizontal: horizontalPadding }]}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Search size={18} color={theme.colors.textMuted} />
          <TextInput
            testID="tx-search-input"
            placeholder="Search merchant, category, notes..."
            placeholderTextColor={theme.colors.textMuted}
            value={query}
            onChangeText={setQuery}
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
          />
        </View>

        {/* Date Filter Pills */}
        <View style={styles.dateRow}>
          {(['all', '7d', '30d'] as const).map((r) => (
            <Pressable
              key={r}
              onPress={() => setDateRange(r)}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    dateRange === r ? theme.colors.primary : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: dateRange === r ? theme.colors.primaryText : theme.colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {r === 'all' ? 'All Time' : r === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Category Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {Array.from(new Set(categories)).map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    selectedCategory === cat ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor:
                    selectedCategory === cat ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    selectedCategory === cat ? theme.colors.primary : theme.colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </ResponsiveContainer>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingHorizontal: horizontalPadding, maxWidth: contentMaxWidth },
        ]}
        ListEmptyComponent={
          loading ? (
            <StateView type="loading" title="Loading transactions..." />
          ) : (
            <StateView
              type="empty"
              title="No transactions match your filters"
              message="Try clearing your search or adding a new transaction."
              actionLabel="Reset Filters"
              onAction={() => {
                setQuery('');
                setSelectedCategory('All');
                setDateRange('all');
              }}
            />
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({ pathname: '/transaction-detail', params: { id: item.id } })
            }
          >
            <Card style={styles.txCard}>
              <View style={styles.row}>
                <CategoryBadge category={item.category} size={40} />
                <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                  <View style={styles.titleRow}>
                    <Text
                      numberOfLines={1}
                      style={[styles.merchant, { color: theme.colors.textPrimary }]}
                    >
                      {item.merchant}
                    </Text>
                    {item.is_flagged && (
                      <View style={[styles.flag, { backgroundColor: theme.colors.dangerSoft }]}>
                        <Text style={{ color: theme.colors.danger, fontSize: 10, fontWeight: '800' }}>
                          ALERT
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[styles.meta, { color: theme.colors.textSecondary }]}
                  >
                    {item.category} • {formatShortDate(item.transaction_date)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.amount,
                    {
                      color:
                        item.type === 'income' ? theme.colors.primary : theme.colors.textPrimary,
                    },
                  ]}
                >
                  {item.type === 'income' ? '+' : '-'}
                  {formatCurrency(item.amount, currency, hidden)}
                </Text>
              </View>
            </Card>
          </Pressable>
        )}
      />

      <Pressable
        testID="tx-fab-add"
        onPress={() => router.push('/transaction-form')}
        style={[
          styles.fab,
          {
            backgroundColor: theme.colors.primary,
            right: width > contentMaxWidth ? (width - contentMaxWidth) / 2 + 20 : 20,
          },
        ]}
      >
        <Plus size={24} color={theme.colors.primaryText} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topControls: { paddingTop: 14, paddingBottom: 8, gap: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, minWidth: 0, fontSize: 14 },
  dateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  list: { paddingTop: 6, paddingBottom: 96, width: '100%', alignSelf: 'center' },
  txCard: { marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  merchant: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  flag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  meta: { fontSize: 12, marginTop: 3 },
  amount: { fontSize: 15, fontWeight: '800', flexShrink: 0 },
  fab: {
    position: 'absolute',
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
});
