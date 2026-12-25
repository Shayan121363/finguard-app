import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { InputField } from '../src/components/InputField';
import { EXPENSE_CATEGORIES } from '../src/constants/categories';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';

export default function BudgetFormScreen() {
  const { theme } = useTheme();
  const { budget, saveBudget } = useFinance();
  const router = useRouter();

  const [totalLimit, setTotalLimit] = useState(
    budget ? String(budget.total_limit) : '3000'
  );
  const [catLimits, setCatLimits] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const c of EXPENSE_CATEGORIES.slice(0, 5)) {
      const found = budget?.categories.find((bc) => bc.category === c.name);
      initial[c.name] = found ? String(found.limit_amount) : '400';
    }
    return initial;
  });

  const handleSave = async () => {
    const total = Number(totalLimit);
    if (isNaN(total) || total <= 0) {
      Alert.alert('Invalid Budget', 'Monthly total limit must be greater than 0.');
      return;
    }
    const categories = Object.entries(catLimits)
      .map(([category, val]) => ({ category, limit_amount: Number(val) }))
      .filter((c) => !isNaN(c.limit_amount) && c.limit_amount > 0);

    await saveBudget(total, categories);
    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card>
        <InputField
          testID="budget-total-input"
          label="Monthly Total Budget Limit"
          keyboardType="numeric"
          value={totalLimit}
          onChangeText={setTotalLimit}
        />

        {Object.keys(catLimits).map((cat) => (
          <InputField
            key={cat}
            label={`${cat} Limit`}
            keyboardType="numeric"
            value={catLimits[cat]}
            onChangeText={(txt) => setCatLimits((prev) => ({ ...prev, [cat]: txt }))}
          />
        ))}

        <Button testID="budget-save-btn" title="Save Monthly Budget" onPress={handleSave} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
});
