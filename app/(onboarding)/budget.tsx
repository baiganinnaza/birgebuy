import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';
import { formatKZT } from '../../src/logic/pricing';

const PRESETS = [
  { label: 'до 10 000 ₸', value: 10000 },
  { label: 'до 30 000 ₸', value: 30000 },
  { label: 'до 100 000 ₸', value: 100000 },
  { label: 'Без ограничений', value: 0 },
];

export default function BudgetScreen() {
  const router = useRouter();
  const { setProfile, completeOnboarding } = useUserStore();
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  function handleNext() {
    if (selected === null) return;
    setProfile({ budgetKZT: selected });
    setLoading(true);
    setTimeout(() => {
      completeOnboarding();
      router.replace('/(tabs)/feed');
    }, 1200);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Подбираем товары…</Text>
            <Text style={styles.loaderSub}>Формируем персональную ленту</Text>
          </View>
        ) : (
          <>
            <Text style={styles.title}>Ваш бюджет на покупку</Text>
            <Text style={styles.subtitle}>Покажем подходящие по цене товары</Text>

            <View style={styles.presets}>
              {PRESETS.map((p) => (
                <TouchableOpacity
                  key={p.value}
                  style={[styles.preset, selected === p.value && styles.presetActive]}
                  onPress={() => setSelected(p.value)}
                >
                  <Text style={[styles.presetText, selected === p.value && styles.presetTextActive]}>
                    {p.label}
                  </Text>
                  {p.value > 0 && (
                    <Text style={[styles.presetSub, selected === p.value && styles.presetSubActive]}>
                      ≈ {formatKZT(p.value / 512)} USD
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.btn, selected === null && styles.btnDisabled]}
              onPress={handleNext}
              disabled={selected === null}
            >
              <Text style={styles.btnText}>Собрать мою ленту 🎯</Text>
            </TouchableOpacity>
          </>
        )}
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
    paddingTop: 60,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 32 },
  presets: { gap: 12, flex: 1, justifyContent: 'center' },
  preset: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 72,
    justifyContent: 'center',
  },
  presetActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  presetText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  presetTextActive: { color: colors.primary },
  presetSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  presetSubActive: { color: colors.primary, opacity: 0.7 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loaderText: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  loaderSub: { fontSize: 14, color: colors.textSecondary },
});
