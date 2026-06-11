import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Platform, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { useGroupStore } from '../../src/store/groupStore';
import { supabase } from '../../src/lib/supabase';
import { CATEGORIES } from '../../src/data/categories';
import { formatKZT } from '../../src/logic/pricing';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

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

  async function doReset() {
    await supabase.auth.signOut();
    resetUser();
    resetGroups();
    router.replace('/(onboarding)/welcome');
  }

  function handleReset() {
    if (Platform.OS === 'web') {
      const ok = window.confirm('Сбросить все данные демо? Это откроет онбординг заново.');
      if (!ok) return;
      doReset();
    } else {
      Alert.alert(
        'Сбросить демо',
        'Все данные будут очищены, откроется онбординг.',
        [
          { text: 'Отмена', style: 'cancel' },
          { text: 'Сбросить', style: 'destructive', onPress: doReset },
        ]
      );
    }
  }

  const genderLabel =
    profile.gender === 'male' ? 'Мужской' :
    profile.gender === 'female' ? 'Женский' : 'Другой';

  return (
    <View style={styles.screen}>
      <View style={styles.topbar}>
        <Text style={styles.topbarTitle}>Профиль</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Profile hero */}
          <View style={styles.profileHero}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{profile.name || 'Имя не указано'}</Text>
                {profile.simVerified && (
                  <View style={styles.esimBadge}>
                    <Text style={styles.esimBadgeText}>eSIM ✓</Text>
                  </View>
                )}
              </View>
              <View style={styles.locRow}>
                <Emoji name="pin" size={13} />
                <Text style={styles.loc}>{profile.city || 'Город не указан'}</Text>
              </View>
            </View>
          </View>

          {/* Savings */}
          <View style={styles.savingsCard}>
            <Text style={styles.savingsLabel}>Сэкономлено с BirgeBuy</Text>
            <Text style={styles.savingsAmount}>{formatKZT(totalSavings)}</Text>
          </View>

          {/* Personal info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Личные данные</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Телефон</Text>
                <Text style={styles.infoVal}>{profile.phone || '—'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Возраст</Text>
                <Text style={styles.infoVal}>{profile.age ? `${profile.age} лет` : '—'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>Пол</Text>
                <Text style={styles.infoVal}>{genderLabel}</Text>
              </View>
              <View style={[styles.infoRow, styles.infoRowLast]}>
                <Text style={styles.infoKey}>Бюджет</Text>
                <Text style={styles.infoVal}>
                  {profile.budgetKZT > 0 ? formatKZT(profile.budgetKZT) : 'Без ограничений'}
                </Text>
              </View>
            </View>
          </View>

          {/* Interests */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Интересы</Text>
            <View style={styles.chipsCard}>
              {selectedCategories.map((cat) => (
                <View key={cat.id} style={styles.chip}>
                  <Emoji name={cat.emoji} size={14} />
                  <Text style={styles.chipText}>{cat.label}</Text>
                </View>
              ))}
              {selectedCategories.length === 0 && (
                <Text style={styles.emptyText}>Интересы не выбраны</Text>
              )}
            </View>
          </View>

          {/* Security */}
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Emoji name="lock" size={15} />
              <Text style={styles.sectionTitle}>Безопасность</Text>
            </View>
            <View style={styles.securityCard}>
              <View style={styles.securityRow}>
                <Text style={styles.securityKey}>Статус eSIM:</Text>
                <View style={styles.securityValRow}>
                  <View style={styles.securityValRow2}>
                    <Emoji name={profile.simVerified ? 'check' : 'hourglass'} size={14} />
                    <Text style={styles.securityVal}>
                      {profile.simVerified ? 'Подтверждено' : 'Не подтверждено'}
                    </Text>
                  </View>
                  {profile.simVerified && (
                    <View style={styles.esimBadge}>
                      <Text style={styles.esimBadgeText}>eSIM ✓</Text>
                    </View>
                  )}
                </View>
              </View>
              {profile.simId && (
                <Text style={styles.esimId}>{profile.simId}</Text>
              )}
              <View style={[styles.securityRow, { marginTop: 8 }]}>
                <Text style={styles.securityKey}>Устройство</Text>
                <Text style={styles.securityVal}>Текущее устройство</Text>
              </View>
            </View>
          </View>

          {/* Reset */}
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <View style={styles.resetBtnInner}>
              <Emoji name="refresh" size={16} />
              <Text style={styles.resetBtnText}>Сбросить демо</Text>
            </View>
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
  topbar: {
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: Platform.OS === 'web' ? 8 : 52,
    paddingBottom: 14,
    paddingHorizontal: spacing.lg,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
    width: '100%',
  },
  topbarTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
  },
  scroll: {
    flexGrow: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
    paddingBottom: 60,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
  },

  profileHero: {
    backgroundColor: colors.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  profileInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  esimBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.xs,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  esimBadgeText: { fontSize: 10, fontWeight: '800', color: colors.accent },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  loc: { fontSize: 12, color: colors.textMuted },

  savingsCard: {
    margin: 12,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.accentLight,
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  savingsLabel: { fontSize: 12, color: colors.accent, fontWeight: '700', marginBottom: 4 },
  savingsAmount: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },

  section: { marginBottom: 2 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 6,
  },
  infoCard: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoRowLast: { borderBottomWidth: 0 },
  infoKey: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  infoVal: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },

  chipsCard: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  emptyText: { fontSize: 13, color: colors.textMuted },

  securityCard: {
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  securityKey: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  securityValRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  securityValRow2: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  securityVal: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  esimId: { fontSize: 11, color: colors.textMuted, marginTop: 2, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },

  resetBtn: {
    marginHorizontal: spacing.lg,
    marginTop: 20,
    backgroundColor: '#FEE2E2',
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  resetBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resetBtnText: { color: colors.danger, fontSize: 15, fontWeight: '700' },
  resetHint: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 6, marginBottom: 16 },
});
