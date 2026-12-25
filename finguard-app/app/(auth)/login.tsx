import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Shield } from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { InputField } from '../../src/components/InputField';
import { ResponsiveContainer } from '../../src/components/ResponsiveContainer';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { loginSchema } from '../../src/types/models';

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { theme } = useTheme();
  const { signIn, enterDemoMode } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setAuthError(null);
    setSubmitting(true);
    const res = await signIn(values.email, values.password);
    setSubmitting(false);
    if (res.error) setAuthError(res.error);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <ResponsiveContainer maxWidth={460}>
          <View style={styles.header}>
            <View style={[styles.logoBadge, { backgroundColor: theme.colors.primarySoft }]}>
              <Shield size={30} color={theme.colors.primary} />
            </View>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Welcome to FinGuard</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Sign in to manage finances & monitor anomalies
            </Text>
          </View>

          <Card>
            {authError ? (
              <View
                testID="login-error-banner"
                style={[styles.errorBanner, { backgroundColor: theme.colors.dangerSoft }]}
              >
                <Text style={[styles.errorBannerText, { color: theme.colors.danger }]}>
                  {authError}
                </Text>
              </View>
            ) : null}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <InputField
                  testID="login-email-input"
                  label="Email Address"
                  placeholder="demo@finguard.app"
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
                  testID="login-password-input"
                  label="Password"
                  placeholder="Enter your password"
                  isPassword
                  value={value}
                  onChangeText={onChange}
                  error={errors.password?.message}
                />
              )}
            />

            <View style={styles.forgotRow}>
              <Link href="/(auth)/forgot-password" asChild>
                <Text
                  testID="forgot-password-link"
                  style={StyleSheet.flatten([styles.link, { color: theme.colors.primary }])}
                >
                  Forgot Password?
                </Text>
              </Link>
            </View>

            <Button
              testID="login-submit-btn"
              title="Sign In"
              loading={submitting}
              onPress={handleSubmit(onSubmit)}
            />

            <Button
              testID="login-demo-btn"
              title="Continue in Demo Mode (Simulated Data)"
              variant="secondary"
              onPress={enterDemoMode}
              style={styles.demoBtn}
            />
          </Card>

          <View style={styles.footerRow}>
            <Text style={{ color: theme.colors.textSecondary }}>Don't have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <Text
                testID="register-link"
                style={StyleSheet.flatten([styles.link, { color: theme.colors.primary }])}
              >
                Create Account
              </Text>
            </Link>
          </View>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  errorBanner: { padding: 12, borderRadius: 10, marginBottom: 14 },
  errorBannerText: { fontSize: 13, fontWeight: '600' },
  forgotRow: { alignItems: 'flex-end', marginBottom: 16 },
  link: { fontSize: 14, fontWeight: '700' },
  demoBtn: { marginTop: 10 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
});
