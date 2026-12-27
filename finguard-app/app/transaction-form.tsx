import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { InputField } from '../src/components/InputField';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../src/constants/categories';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import { transactionSchema } from '../src/types/models';

type TxForm = z.infer<typeof transactionSchema>;

export default function TransactionFormScreen() {
  const { theme } = useTheme();
  const { transactions, addTransaction, updateTransaction } = useFinance();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = transactions.find((t) => t.id === id);

  const [saving, setSaving] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TxForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: existing?.type || 'expense',
      amount: existing ? String(existing.amount) : '',
      category: existing?.category || 'Food & Dining',
      merchant: existing?.merchant || '',
      description: existing?.description || '',
      transaction_date: existing?.transaction_date || new Date().toISOString(),
    },
  });

  const currentType = watch('type');
  const currentCategory = watch('category');
  const categoryList = currentType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const onSubmit = async (values: TxForm) => {
    setSaving(true);
    try {
      if (existing) {
        await updateTransaction(existing.id, {
          type: values.type,
          amount: Number(values.amount),
          category: values.category,
          merchant: values.merchant,
          description: values.description || '',
        });
        router.back();
      } else {
        const res = await addTransaction({
          type: values.type,
          amount: Number(values.amount),
          category: values.category,
          merchant: values.merchant,
          description: values.description || '',
          transaction_date: values.transaction_date,
        });
        if (res.flagged) {
          Alert.alert(
            'Anomaly Alert Triggered',
            'This transaction was saved and flagged by FinGuard Smart Fraud Detection for your review.',
            [{ text: 'OK', onPress: () => router.back() }]
          );
        } else {
          router.back();
        }
      }
    } catch (e: any) {
      Alert.alert('Save Failed', e?.message || 'Unable to save transaction.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
      keyboardShouldPersistTaps="handled"
    >
      <ResponsiveContainer maxWidth={560}>
      <Card>
        {/* Type Toggle */}
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Transaction Type</Text>
        <View style={styles.toggleRow}>
          {(['expense', 'income'] as const).map((tp) => (
            <Pressable
              key={tp}
              testID={`tx-type-${tp}`}
              onPress={() => {
                setValue('type', tp);
                setValue(
                  'category',
                  tp === 'income' ? INCOME_CATEGORIES[0].name : EXPENSE_CATEGORIES[0].name
                );
              }}
              style={[
                styles.toggleBtn,
                {
                  backgroundColor:
                    currentType === tp ? theme.colors.primary : theme.colors.inputBg,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    currentType === tp ? theme.colors.primaryText : theme.colors.textSecondary,
                  fontWeight: '700',
                  textTransform: 'capitalize',
                }}
              >
                {tp}
              </Text>
            </Pressable>
          ))}
        </View>

        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value } }) => (
            <InputField
              testID="tx-amount-input"
              label="Amount"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={value}
              onChangeText={onChange}
              error={errors.amount?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="merchant"
          render={({ field: { onChange, value } }) => (
            <InputField
              testID="tx-merchant-input"
              label={currentType === 'income' ? 'Income Source' : 'Merchant / Payee'}
              placeholder={currentType === 'income' ? 'e.g. TechCorp Payroll' : 'e.g. Starbucks'}
              value={value}
              onChangeText={onChange}
              error={errors.merchant?.message}
            />
          )}
        />

        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Category</Text>
        <View style={styles.catGrid}>
          {categoryList.map((cat) => (
            <Pressable
              key={cat.name}
              onPress={() => setValue('category', cat.name)}
              style={[
                styles.catChip,
                {
                  backgroundColor:
                    currentCategory === cat.name ? theme.colors.primarySoft : theme.colors.inputBg,
                  borderColor:
                    currentCategory === cat.name ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    currentCategory === cat.name
                      ? theme.colors.primary
                      : theme.colors.textSecondary,
                  fontSize: 12,
                  fontWeight: '600',
                }}
              >
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, value } }) => (
            <InputField
              testID="tx-notes-input"
              label="Notes (Optional)"
              placeholder="Add description..."
              value={value}
              onChangeText={onChange}
              error={errors.description?.message}
            />
          )}
        />

        <Button
          testID="tx-save-btn"
          title={existing ? 'Update Transaction' : 'Save Transaction'}
          loading={saving}
          onPress={handleSubmit(onSubmit)}
        />
      </Card>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  toggleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  toggleBtn: {
    flex: 1,
    minWidth: 110,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  catChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
});
