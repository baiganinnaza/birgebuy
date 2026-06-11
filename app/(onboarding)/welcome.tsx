import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, radii, typography, shadow, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

const VALUES = [
  { name: 'cart',     text: 'Объединяйтесь с другими покупателями для оптовых цен' },
  { name: 'moneybag', text: 'Экономьте до 40% на товарах с AliExpress, Amazon, Temu' },
  { name: 'lock',     text: 'Безопасная идентификация через eSIM вашего телефона' },
] as const;

const DIAMOND_COUNT = 13;

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <View style={styles.container}>

        {/* ── Brand wordmark ── */}
        <View style={styles.brand}>
          <Text style={styles.brandName}>BirgeBuy</Text>
          <Text style={styles.brandSub}>бірге — вместе</Text>
        </View>

        {/* ── Hero title ── */}
        <View style={styles.heroWrap}>
          <Text style={styles.heroText}>
            {'Покупайте '}
            <Text style={styles.heroAccent}>вместе</Text>
            {' —\nплатите меньше'}
          </Text>
        </View>

        {/* ── Values list ── */}
        <View style={styles.values}>
          <View style={styles.divider} />
          {VALUES.map((v, i) => (
            <React.Fragment key={i}>
              <View style={styles.valueRow}>
                <Emoji name={v.name} size={24} style={styles.valueEmoji} />
                <Text style={styles.valueText}>{v.text}</Text>
              </View>
              <View style={styles.divider} />
            </React.Fragment>
          ))}
        </View>

        {/* ── Spacer ── */}
        <View style={styles.spacer} />

        {/* ── KZ ornament ── */}
        <View style={styles.ornamentRow}>
          {Array.from({ length: DIAMOND_COUNT }, (_, i) => (
            <View key={i} style={styles.diamond} />
          ))}
        </View>

        {/* ── Actions ── */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => router.push('/(onboarding)/register')}
            activeOpacity={0.82}
          >
            <Text style={styles.btnPrimaryText}>Зарегистрироваться</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnGhost}
            onPress={() => router.push('/(onboarding)/login')}
            activeOpacity={0.82}
          >
            <Text style={styles.btnGhostText}>Войти</Text>
          </TouchableOpacity>

          <Text style={styles.footerNote}>Бесплатно · Без регистрации карты</Text>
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
    paddingHorizontal: spacing.xl,
    paddingTop: 64,
    paddingBottom: 40,
  },

  // Brand
  brand: {
    marginBottom: 0,
  },
  brandName: {
    fontFamily: 'Spectral_700Bold',
    fontSize: 32,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  brandSub: {
    ...typography.caption,
    marginTop: 2,
  },

  // Hero
  heroWrap: {
    marginTop: 32,
    marginBottom: 28,
  },
  heroText: {
    ...typography.hero,
  },
  heroAccent: {
    color: colors.primary,
  },

  // Values
  values: {
    marginBottom: 0,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  valueEmoji: {
    flexShrink: 0,
  },
  valueText: {
    ...typography.bodyMuted,
    flex: 1,
  },

  // Spacer
  spacer: { flex: 1 },

  // KZ ornament — row of tiny rotated diamonds
  ornamentRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginBottom: 20,
  },
  diamond: {
    width: 6,
    height: 6,
    backgroundColor: colors.gold,
    opacity: 0.45,
    transform: [{ rotate: '45deg' }],
  },

  // Actions
  actions: {
    gap: 0,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  btnPrimaryText: {
    fontFamily: 'GolosText_600SemiBold',
    fontSize: 16,
    color: '#fff',
    letterSpacing: 0.2,
  },
  btnGhost: {
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  btnGhostText: {
    fontFamily: 'GolosText_600SemiBold',
    fontSize: 16,
    color: colors.textPrimary,
  },
  footerNote: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: 12,
  },
});
