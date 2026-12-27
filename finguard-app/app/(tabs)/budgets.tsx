import { useRouter } from 'expo-router';
import { Plus, Target } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { StateView } from '../../src/components/StateView';
import { useAuth } from '../../src/context/AuthContext';
import { useFinance } from '../../src/context/FinanceContext';
import { useTheme } from '../../src/context/ThemeContext';
import { clamp, formatCurrency, getCurrentMonthKey } from '../../src/utils/formatters';

export default function BudgetsScreen() {
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { budget, transactions, goals, contributeToGoal } = useFinance();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const [contribAmounts, setContribAmounts] = useState<Record<string, string>>({});

  const currency = profile?.currency || 'USD';
  const hidden = profile?.privacy_hide_balances || false;
  const currMonth = getCurrentMonthKey();

  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    let total = 0;
    for (const t of transactions) {
      if (t.type === 'expense' && t.transaction_date.slice(0, 7) === currMonth) {
        map[t.category] = (map[t.category] || 0) + t.amount;
        total += t.amount;
      }
    }
    return { map, total };
  }, [transactions, currMonth]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
      {/* Monthly Budget Summary */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Monthly Budget ({currMonth})
        </Text>
        <Pressable testID="budget-configure-btn" onPress={() => router.push('/budget-form')}>
          <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 13 }}>
            Configure
          </Text>
        </Pressable>
      </View>

      {budget ? (
        <Card style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              Total Spent / Limit
            </Text>
            <Text style={[styles.boldVal, { color: theme.colors.textPrimary }]}>
              {formatCurrency(spentByCategory.total, currency, hidden)} /{' '}
              {formatCurrency(budget.total_limit, currency, hidden)}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: theme.colors.border }]}>
            <View
              style={[
                styles.fill,
                {
                  width: `${clamp((spentByCategory.total / budget.total_limit) * 100, 0, 100)}%`,
                  backgroundColor:
                    spentByCategory.total > budget.total_limit
                      ? theme.colors.danger
                      : theme.colors.primary,
                },
              ]}
            />
          </View>
          <Text style={[styles.remaining, { color: theme.colors.textSecondary }]}>
            Remaining: {formatCurrency(budget.total_limit - spentByCategory.total, currency, hidden)}
          </Text>

          {/* Category Breakdown */}
          <View style={{ marginTop: 14, gap: 12 }}>
            {budget.categories.map((bc) => {
              const spent = spentByCategory.map[bc.category] || 0;
              const pct = Math.round((spent / bc.limit_amount) * 100);
              const barColor =
                pct >= 100
                  ? theme.colors.danger
                  : pct >= 80
                    ? theme.colors.warning
                    : theme.colors.primary;
              return (
                <View key={bc.id}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: theme.colors.textPrimary, fontWeight: '600', fontSize: 13 }}>
                      {bc.category}
                    </Text>
                    <Text style={{ color: barColor, fontWeight: '700', fontSize: 12 }}>
                      {pct}% ({formatCurrency(spent, currency, hidden)} /{' '}
                      {formatCurrency(bc.limit_amount, currency, hidden)})
                    </Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: theme.colors.border, marginTop: 5 }]}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${clamp(pct, 0, 100)}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </Card>
      ) : (
        <Card style={styles.card}>
          <StateView
            type="empty"
            title="No monthly budget set"
            actionLabel="Create Budget"
            onAction={() => router.push('/budget-form')}
          />
        </Card>
      )}

      {/* Savings Goals */}
      <View style={[styles.sectionHeader, { marginTop: 14 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Target size={18} color={theme.colors.primary} />
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Savings Goals
          </Text>
        </View>
        <Pressable
          testID="goal-add-btn"
          onPress={() => router.push('/goal-form')}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
        >
          <Plus size={16} color={theme.colors.primary} />
          <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 13 }}>
            New Goal
          </Text>
        </Pressable>
      </View>

      {goals.length === 0 ? (
        <Card>
          <StateView
            type="empty"
            title="No savings goals yet"
            message="Set a target amount and track contributions toward your financial milestones."
            actionLabel="Create Savings Goal"
            onAction={() => router.push('/goal-form')}
          />
        </Card>
      ) : (
        goals.map((goal) => {
          const pct = Math.round((goal.current_amount / goal.target_amount) * 100);
          const remaining = Math.max(0, goal.target_amount - goal.current_amount);
          return (
            <Card key={goal.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={[styles.goalTitle, { color: theme.colors.textPrimary }]}>
                  {goal.title}
                </Text>
                <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 13 }}>
                  {pct}%
                </Text>
              </View>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                {formatCurrency(goal.current_amount, currency, hidden)} saved of{' '}
                {formatCurrency(goal.target_amount, currency, hidden)} • Remaining:{' '}
                {formatCurrency(remaining, currency, hidden)}
              </Text>
              <View style={[styles.track, { backgroundColor: theme.colors.border, marginTop: 8 }]}>
                <View
                  style={[
                    styles.fill,
                    { width: `${clamp(pct, 0, 100)}%`, backgroundColor: theme.colors.primary },
                  ]}
                />
              </View>
              {goal.status !== 'completed' && (
                <View style={styles.contribRow}>
                  <TextInput
                    placeholder="Amount"
                    placeholderTextColor={theme.colors.textMuted}
                    keyboardType="numeric"
                    value={contribAmounts[goal.id] || ''}
                    onChangeText={(txt) =>
                      setContribAmounts((prev) => ({ ...prev, [goal.id]: txt }))
                    }
                    style={[
                      styles.contribInput,
                      {
                        backgroundColor: theme.colors.inputBg,
                        borderColor: theme.colors.border,
                        color: theme.colors.textPrimary,
                      },
                    ]}
                  />
                  <Button
                    title="Contribute"
                    size="sm"
                    onPress={() => {
                      const amt = Number(contribAmounts[goal.id]);
                      if (amt > 0) {
                        contributeToGoal(goal.id, amt);
                        setContribAmounts((prev) => ({ ...prev, [goal.id]: '' }));
                      }
                    }}
                    style={{ flexShrink: 0 }}
                  />
                </View>
              )}
            </Card>
          );
        })
      )}
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  card: { marginBottom: 12 },
  rowBetween: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  label: { fontSize: 13, fontWeight: '600' },
  boldVal: { fontSize: 14, fontWeight: '800' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 8 },
  fill: { height: '100%', borderRadius: 4 },
  remaining: { fontSize: 12, marginTop: 6 },
  goalTitle: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  contribRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, alignItems: 'center' },
  contribInput: {
    flex: 1,
    minWidth: 110,
    height: 40,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
  },
});
