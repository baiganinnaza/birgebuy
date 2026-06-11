import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { CATEGORIES, CategoryId } from '../../src/data/categories';
import { useUserStore } from '../../src/store/userStore';
import { CategoryChip } from '../../src/components/CategoryChip';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';

const MIN_INTERESTS = 3;

export default function InterestsScreen() {
  const router = useRouter();
  const setProfile = useUserStore((s) => s.setProfile);
  const [selected, setSelected] = useState<CategoryId[]>([]);

  function toggle(id: CategoryId) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleNext() {
    setProfile({ interests: selected });
    router.push('/(onboarding)/budget');
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <Text style={styles.title}>Что вас интересует?</Text>
          <Text style={styles.subtitle}>
            Выберите минимум {MIN_INTERESTS} категории — подберём лучшие предложения
          </Text>

          <View style={styles.counter}>
            <Text style={styles.counterText}>
              Выбрано: <Text style={{ color: colors.primary, fontWeight: '700' }}>{selected.length}</Text>
            </Text>
          </View>

          <View style={styles.grid}>
            {CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat.id}
                category={cat}
                selected={selected.includes(cat.id)}
                onPress={() => toggle(cat.id)}
              />
            ))}
          </View>

          <TouchableOpacity
            style={[styles.btn, selected.length < MIN_INTERESTS && styles.btnDisabled]}
            onPress={handleNext}
            disabled={selected.length < MIN_INTERESTS}
          >
            <Text style={styles.btnText}>Далее ({selected.length}/{MIN_INTERESTS}+)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  scroll: { flexGrow: 1, alignItems: Platform.OS === 'web' ? 'center' : undefined },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    padding: spacing.xl,
    paddingTop: 60,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 20, lineHeight: 20 },
  counter: {
    backgroundColor: colors.primaryLight,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  counterText: { fontSize: 14, color: colors.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.xl, marginHorizontal: -4 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
