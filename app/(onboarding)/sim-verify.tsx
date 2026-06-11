import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';

const STEPS = [
  { label: 'Запрос к оператору…', icon: '📡' },
  { label: 'Проверка eSIM-профиля…', icon: '🔍' },
  { label: 'Устройство подтверждено', icon: '✅' },
];

function AnimatedStep({ step, index, active }: { step: typeof STEPS[0]; index: number; active: boolean }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(10);

  useEffect(() => {
    if (active) {
      opacity.value = withDelay(index * 800, withTiming(1, { duration: 400 }));
      translateY.value = withDelay(index * 800, withTiming(0, { duration: 400 }));
    }
  }, [active, index, opacity, translateY]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.step, style]}>
      <Text style={styles.stepIcon}>{step.icon}</Text>
      <Text style={styles.stepLabel}>{step.label}</Text>
    </Animated.View>
  );
}

export default function SimVerifyScreen() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);

  const doneOpacity = useSharedValue(0);
  const doneScale = useSharedValue(0.8);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => {
      setDone(true);
      doneOpacity.value = withTiming(1, { duration: 500 });
      doneScale.value = withTiming(1, { duration: 500 });
    }, STEPS.length * 800 + 600);
    return () => clearTimeout(t);
  }, [started, doneOpacity, doneScale]);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => router.push('/(onboarding)/interests'), 1800);
    return () => clearTimeout(t);
  }, [done, router]);

  const doneStyle = useAnimatedStyle(() => ({
    opacity: doneOpacity.value,
    transform: [{ scale: doneScale.value }],
  }));

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.simIcon}>
          <Text style={styles.simEmoji}>📲</Text>
        </View>

        <Text style={styles.title}>Безопасная идентификация через eSIM</Text>
        <Text style={styles.subtitle}>Проверяем вашу SIM-карту для защиты аккаунта</Text>

        <View style={styles.steps}>
          {STEPS.map((s, i) => (
            <AnimatedStep key={i} step={s} index={i} active={started} />
          ))}
        </View>

        {done && (
          <Animated.View style={[styles.successBox, doneStyle]}>
            <Text style={styles.successTitle}>✓ Подтверждено через eSIM ID</Text>
            <Text style={styles.successId}>KZ-ESIM-****-****</Text>
          </Animated.View>
        )}

        <View style={styles.info}>
          <Text style={styles.infoText}>
            🔒 eSIM-профиль — аппаратный якорь личности. Защита от фейковых аккаунтов в групповых покупках. В продакшене — интеграция с оператором.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    padding: spacing.xl,
    paddingTop: 80,
    alignItems: 'center',
  },
  simIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  simEmoji: { fontSize: 48 },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  steps: { width: '100%', gap: 16, marginBottom: spacing.xl },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 16,
    gap: 12,
  },
  stepIcon: { fontSize: 22 },
  stepLabel: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  successBox: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.lg,
    padding: spacing.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.xl,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  successTitle: { fontSize: 16, fontWeight: '700', color: colors.accent, marginBottom: 4 },
  successId: { fontSize: 13, color: colors.textSecondary, fontFamily: 'monospace' },
  info: {
    backgroundColor: colors.primaryLight,
    borderRadius: radii.md,
    padding: spacing.md,
    width: '100%',
  },
  infoText: { fontSize: 12, color: colors.primary, lineHeight: 18 },
});
