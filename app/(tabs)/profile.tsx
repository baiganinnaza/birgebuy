import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Platform, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { useGroupStore } from '../../src/store/groupStore';
import { CATEGORIES } from '../../src/data/categories';
import { SimBadge } from '../../src/components/SimBadge';
import { CategoryChip } from '../../src/components/CategoryChip';
import { formatKZT } from '../../src/logic/pricing';
import { colors, radii, shadow, spacing, WEB_MAX_WIDTH } from '../../src/theme';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const { resetDemo: resetUser } = useUserStore();
  const { getTotalSavings, resetDemo: resetGroups } = useGroupStore();

  const initials = profile.name
    ? profile.name.slice(0, 2).toUpperCase()
    : '??';

  const totalSavings = getTotalSavings();
  const selectedCategories = CATEGORIES.filter((c) => profile.interests.includes(c.id));

  function handleReset() {
    if (Platform.OS === 'web') {
      const ok = window.confirm('Сбросить все данные демо? Это откроет онбординг заново.');
      if (!ok) return;
      resetUser();
      resetGroups();
      router.replace('/(onboarding)/welcome');
    } else {
      Alert.alert(
        'Сбросить демо',
        'Все данные будут очищены, откроется онбординг.',
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Сбросить',
            style: 'destructive',
            onPress: () => {
              resetUser();
              resetGroups();
              router.replace('/(onboarding)/welcome');
            },
          },
        ]
      );
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.pageTitle}>Профиль</Text>

          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.avatarInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{profile.name || 'Имя не указано'}</Text>
                {profile.simVerified && <SimBadge />}
              </View>
              <Text style={styles.city}>📍 {profile.city || 'Город не указан'}</Text>
            </View>
          </View>

          {/* Savings */}
          <View style={[styles.card, styles.savingsCard]}>
            <Text style={styles.savingsLabel}>Сэкономлено с BirgeBuy</Text>
            <Text style={styles.savingsAmount}>{formatKZT(totalSavings)}</Text>
          </View>

          {/* Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Личные данные</Text>
            <InfoRow label="Телефон" value={profile.phone || '—'} />
            <InfoRow label="Возраст" value={profile.age ? `${profile.age} лет` : '—'} />
            <InfoRow
              label="Пол"
              value={
                profile.gender === 'male' ? 'Мужской' :
                profile.gender === 'female' ? 'Женский' : 'Другой'
              }
            />
            <InfoRow
              label="Бюджет"
              value={profile.budgetKZT > 0 ? formatKZT(profile.budgetKZT) : 'Без ограничений'}
            />
          </View>

          {/* Interests */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Интересы</Text>
            <View style={styles.chips}>
              {selectedCategories.map((cat) => (
                <CategoryChip key={cat.id} category={cat} selected />
              ))}
              {selectedCategories.length === 0 && (
                <Text style={styles.emptyText}>Интересы не выбраны</Text>
              )}
            </View>
          </View>

          {/* eSIM Security */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🔐 Безопасность</Text>
            <View style={styles.simRow}>
              <View>
                <Text style={styles.simStatus}>
                  Статус eSIM: {profile.simVerified ? '✅ Подтверждено' : '⏳ Не подтверждено'}
                </Text>
                {profile.simId ? (
                  <Text style={styles.simId}>{profile.simId}</Text>
                ) : null}
              </View>
              {profile.simVerified && <SimBadge />}
            </View>
            {profile.simVerified && (
              <>
                <InfoRow label="Устройство" value="Текущее устройство" />
                <TouchableOpacity style={styles.conceptBtn}>
                  <Text style={styles.conceptBtnText}>
                    Перенести профиль на новое устройство
                    <Text style={styles.conceptTag}> (концепт)</Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Reset */}
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>🔄 Сбросить демо</Text>
          </TouchableOpacity>
          <Text style={styles.resetHint}>Откроет онбординг заново для повторной демонстрации</Text>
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
  scroll: {
    flexGrow: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
    paddingBottom: 60,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    paddingHorizontal: spacing.lg,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingTop: Platform.OS === 'web' ? 24 : 60,
    marginBottom: 20,
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  avatarInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
  city: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 12,
    ...shadow.card,
  },
  savingsCard: {
    backgroundColor: colors.accentLight,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    paddingVertical: 20,
  },
  savingsLabel: { fontSize: 13, color: colors.accent, fontWeight: '600', marginBottom: 4 },
  savingsAmount: { fontSize: 28, fontWeight: '800', color: colors.accent },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: { fontSize: 13, color: colors.textSecondary },
  infoValue: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  emptyText: { fontSize: 13, color: colors.textMuted },
  simRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  simStatus: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  simId: { fontSize: 11, color: colors.textMuted, fontFamily: 'monospace', marginTop: 2 },
  conceptBtn: {
    marginTop: 8,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  conceptBtnText: { fontSize: 13, color: colors.textSecondary },
  conceptTag: { fontSize: 11, color: colors.textMuted },
  resetBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  resetBtnText: { color: colors.danger, fontSize: 15, fontWeight: '700' },
  resetHint: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
});
