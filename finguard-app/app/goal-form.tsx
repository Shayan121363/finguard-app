import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet } from 'react-native';
import { z } from 'zod';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { InputField } from '../src/components/InputField';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import { goalSchema } from '../src/types/models';

type GoalForm = z.infer<typeof goalSchema>;

export default function GoalFormScreen() {
  const { theme } = useTheme();
  const { addGoal } = useFinance();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: { title: '', target_amount: '', target_date: '2027-06-30', category: 'Savings' },
  });

  const onSubmit = async (values: GoalForm) => {
    await addGoal({
      title: values.title,
      target_amount: Number(values.target_amount),
      target_date: values.target_date,
      category: values.category,
    });
    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer maxWidth={560}>
      <Card>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, value } }) => (
            <InputField
              testID="goal-title-input"
              label="Goal Title"
              placeholder="e.g. Emergency Fund"
              value={value}
              onChangeText={onChange}
              error={errors.title?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="target_amount"
          render={({ field: { onChange, value } }) => (
            <InputField
              testID="goal-target-input"
              label="Target Amount"
              placeholder="5000"
              keyboardType="numeric"
              value={value}
              onChangeText={onChange}
              error={errors.target_amount?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="category"
          render={({ field: { onChange, value } }) => (
            <InputField
              label="Category"
              placeholder="Safety Net, Travel, Tech..."
              value={value}
              onChangeText={onChange}
              error={errors.category?.message}
            />
          )}
        />
        <Button testID="goal-save-btn" title="Create Savings Goal" onPress={handleSubmit(onSubmit)} />
      </Card>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
});
