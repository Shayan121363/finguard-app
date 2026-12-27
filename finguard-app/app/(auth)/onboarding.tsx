import { useRouter } from 'expo-router';
import { ShieldCheck, Sparkles, TrendingUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { ResponsiveContainer, useResponsive } from '../../src/components/ResponsiveContainer';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';

const SLIDES = [
  {
    title: 'Smart Personal Finance',
    subtitle:
      'Track income, expenses, budgets, and savings goals in one unified dark-navy FinTech workspace.',
    icon: TrendingUp,
  },
  {
    title: 'Explainable Anomaly Alerts',
    subtitle:
      'Rule-based fraud detection flags unusual spikes, duplicates, and off-hours activity with clear explanations.',
    icon: ShieldCheck,
  },
  {
    title: 'Offline AI Insights & Reports',
    subtitle:
      'Get actionable spending insights, financial health scores, and instant CSV/PDF exports.',
    icon: Sparkles,
  },
];

export default function OnboardingScreen() {
  const { theme } = useTheme();
  const { completeOnboarding } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const { isSmallPhone, horizontalPadding } = useResponsive();

  const current = SLIDES[step];
  const Icon = current.icon;

  const handleNext = async () => {
    if (step < SLIDES.length - 1) {
      setStep(step + 1);
    } else {
      await completeOnboarding();
      router.replace('/(auth)/login');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background, paddingHorizontal: horizontalPadding }]}>
      <ResponsiveContainer maxWidth={520} style={styles.inner}>
      <View style={styles.content}>
        <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
          <Icon size={48} color={theme.colors.primary} />
        </View>
        <Text style={[styles.brand, { color: theme.colors.primary }]}>FINGUARD</Text>
        <Text style={[styles.title, { color: theme.colors.textPrimary, fontSize: isSmallPhone ? 22 : 26 }]}>
          {current.title}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {current.subtitle}
        </Text>

        <View style={styles.dots}>
          {SLIDES.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    idx === step ? theme.colors.primary : theme.colors.border,
                  width: idx === step ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          testID="onboarding-next-btn"
          title={step === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
        />
        <Button
          testID="onboarding-skip-btn"
          title="Skip to Sign In"
          variant="ghost"
          onPress={async () => {
            await completeOnboarding();
            router.replace('/(auth)/login');
          }}
        />
      </View>
      </ResponsiveContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingVertical: 24 },
  inner: { flex: 1, justifyContent: 'space-between' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  brand: { fontSize: 12, fontWeight: '800', letterSpacing: 2.5, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', textAlign: 'center', marginBottom: 12 },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, paddingHorizontal: 12 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 32 },
  dot: { height: 8, borderRadius: 4 },
  footer: { gap: 10 },
});
