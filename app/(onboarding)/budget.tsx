import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { supabase } from '../../src/lib/supabase';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';

const PRESETS = [
  { label: 'до 10 000 ₸', value: 10000 },
  { label: 'до 30 000 ₸', value: 30000 },
  { label: 'до 100 000 ₸', value: 100000 },
  { label: 'Без ограничений', value: 0 },
];

const CHECK_SVG = '✓';

export default function BudgetScreen() {
  const router = useRouter();
  const { setProfile, completeOnboarding } = useUserStore();
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleNext() {
    if (selected === null) return;
    setProfile({ budgetKZT: selected });
    completeOnboarding();
    setLoading(true);

    const latest = useUserStore.getState().profile;

    if (latest.userId) {
      try {
        await supabase.from('profiles').upsert({
          id: latest.userId,
          name: latest.name,
          phone: latest.phone,
          age: latest.age,
          gender: latest.gender,
          city: latest.city,
          interests: latest.interests,
          budget_kzt: selected,
          sim_verified: true,
          sim_id: latest.simId,
          onboarding_complete: true,
        });
      } catch {
        // Graceful degradation
      }
    }

    setTimeout(() => {
      router.replace('/(tabs)/feed');
    }, 800);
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

            <View style={styles.options}>
              {PRESETS.map((p) => {
                const isSelected = selected === p.value;
                return (
                  <TouchableOpacity
                    key={p.value}
                    style={[styles.option, isSelected && styles.optionSelected]}
                    onPress={() => setSelected(p.value)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.optionMain}>
                      <View style={[styles.optionIcon, isSelected && styles.optionIconSelected]}>
                        <Text style={[styles.optionIconText, isSelected && styles.optionIconTextSelected]}>₸</Text>
                      </View>
                      <Text style={styles.optionTitle}>{p.label}</Text>
                    </View>
                    <View style={[styles.optionCheck, isSelected && styles.optionCheckSelected]}>
                      {isSelected && <Text style={styles.checkMark}>{CHECK_SVG}</Text>}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.btn, selected === null && styles.btnDisabled]}
              onPress={handleNext}
              disabled={selected === null}
            >
              <Text style={styles.btnText}>Собрать мою ленту →</Text>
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
  title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 24, letterSpacing: -0.4 },
  options: { flex: 1, justifyContent: 'center', gap: 0 },
  option: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    marginBottom: 10,
  },
  optionSelected: {
    borderColor: colors.primary,
  },
  optionMain: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  optionIcon: {
    width: 38,
    height: 38,
    borderRadius: radii.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconSelected: {
    backgroundColor: colors.primary,
  },
  optionIconText: { fontSize: 16, color: colors.primary, fontWeight: '700' },
  optionIconTextSelected: { color: '#fff' },
  optionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  optionCheck: {
    width: 22,
    height: 22,
    borderRadius: radii.xs,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCheckSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkMark: { color: '#fff', fontSize: 12, fontWeight: '800' },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loaderText: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  loaderSub: { fontSize: 14, color: colors.textSecondary },
});
