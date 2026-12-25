import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { InputField } from '../../src/components/InputField';
import { ResponsiveContainer } from '../../src/components/ResponsiveContainer';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { registerSchema } from '../../src/types/models';

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const { theme } = useTheme();
  const { signUp } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterForm) => {
    setErrorMsg(null);
    setLoading(true);
    const res = await signUp(values.fullName, values.email, values.password);
    setLoading(false);
    if (res.error) setErrorMsg(res.error);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ResponsiveContainer maxWidth={460}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Start tracking finances with built-in anomaly protection
        </Text>

        <Card>
          {errorMsg ? (
            <View style={[styles.errBox, { backgroundColor: theme.colors.dangerSoft }]}>
              <Text style={{ color: theme.colors.danger, fontSize: 13 }}>{errorMsg}</Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, value } }) => (
              <InputField
                testID="register-name-input"
                label="Full Name"
                placeholder="Ali Khan"
                value={value}
                onChangeText={onChange}
                error={errors.fullName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <InputField
                testID="register-email-input"
                label="Email Address"
                placeholder="ali@finguard.dev"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <InputField
                testID="register-password-input"
                label="Password"
                placeholder="Minimum 8 chars with number"
                isPassword
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value } }) => (
              <InputField
                testID="register-confirm-input"
                label="Confirm Password"
                placeholder="Re-enter password"
                isPassword
                value={value}
                onChangeText={onChange}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Button
            testID="register-submit-btn"
            title="Create Account"
            loading={loading}
            onPress={handleSubmit(onSubmit)}
          />
        </Card>

        <View style={styles.footerRow}>
          <Text style={{ color: theme.colors.textSecondary }}>Already have an account? </Text>
          <Link href="/(auth)/login" asChild>
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Sign In</Text>
          </Link>
        </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  errBox: { padding: 12, borderRadius: 10, marginBottom: 14 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
});
