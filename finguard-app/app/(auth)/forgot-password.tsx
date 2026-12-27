import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { InputField } from '../../src/components/InputField';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function ForgotPasswordScreen() {
  const { theme } = useTheme();
  const { resetPassword } = useAuth();
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address');
      return;
    }
    setError(null);
    const res = await resetPassword(email.trim());
    if (res.error) setError(res.error);
    else setSent(true);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
        <ResponsiveContainer maxWidth={460}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Reset Password</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Enter your account email to receive reset instructions.
        </Text>

        <Card>
          {sent ? (
            <View>
              <Text style={[styles.successText, { color: theme.colors.primary }]}>
                Reset instructions have been sent to {email}.
              </Text>
              <Button title="Back to Sign In" onPress={() => router.back()} />
            </View>
          ) : (
            <View>
              <InputField
                testID="forgot-email-input"
                label="Email Address"
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                error={error || undefined}
              />
              <Button testID="forgot-submit-btn" title="Send Reset Link" onPress={handleReset} />
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => router.back()}
                style={{ marginTop: 8 }}
              />
            </View>
          )}
        </Card>
        </ResponsiveContainer>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', paddingVertical: 20 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  successText: { fontSize: 14, fontWeight: '600', marginBottom: 16, lineHeight: 20 },
});
