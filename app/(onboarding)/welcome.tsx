import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radii, WEB_MAX_WIDTH } from '../../src/theme';

const BULLETS = [
  { emoji: '🛒', text: 'Объединяйтесь с другими покупателями для оптовых цен' },
  { emoji: '💰', text: 'Экономьте до 40% на товарах с AliExpress, Amazon, Temu' },
  { emoji: '🔐', text: 'Безопасная идентификация через eSIM вашего телефона' },
];

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <LinearGradient colors={['#EDE9FF', '#F7F7FB', '#FFFFFF']} style={styles.gradient}>
      <View style={styles.container}>
        <View style={styles.logoWrap}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🛍️</Text>
          </View>
          <Text style={styles.logoText}>BirgeBuy</Text>
          <Text style={styles.tagline}>Покупайте вместе — платите меньше</Text>
        </View>

        <View style={styles.bullets}>
          {BULLETS.map((b, i) => (
            <View key={i} style={styles.bullet}>
              <Text style={styles.bulletEmoji}>{b.emoji}</Text>
              <Text style={styles.bulletText}>{b.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.btnGroup}>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => router.push('/(onboarding)/register')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>Создать аккаунт</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => router.push('/(onboarding)/login')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnSecondaryText}>Войти</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>Бесплатно · Без регистрации карты</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    paddingHorizontal: spacing.xl,
    paddingTop: 80,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  logoEmoji: { fontSize: 44 },
  logoText: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  bullets: {
    gap: 16,
    flex: 1,
    justifyContent: 'center',
  },
  bullet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  bulletEmoji: { fontSize: 24 },
  bulletText: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
    fontWeight: '500',
  },
  btnGroup: {
    gap: 12,
    marginTop: spacing.xl,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  btnSecondary: {
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
  },
  btnSecondaryText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  hint: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 12,
  },
});
