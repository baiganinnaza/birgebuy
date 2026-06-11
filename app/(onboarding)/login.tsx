import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Platform, KeyboardAvoidingView, ScrollView, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase, phoneToEmail } from '../../src/lib/supabase';
import { useUserStore } from '../../src/store/userStore';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';

export default function LoginScreen() {
  const router = useRouter();
  const setProfile = useUserStore((s) => s.setProfile);

  const [phone, setPhone] = useState('+7 ');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid = phone.replace(/\D/g, '').length === 11 && password.length >= 6;

  function handlePhone(val: string) {
    const digits = val.replace(/\D/g, '');
    let formatted = '+7 ';
    if (digits.length > 1) {
      const rest = digits.slice(1);
      if (rest.length <= 3) formatted += rest;
      else if (rest.length <= 6) formatted += `${rest.slice(0, 3)} ${rest.slice(3)}`;
      else if (rest.length <= 8) formatted += `${rest.slice(0, 3)} ${rest.slice(3, 6)}-${rest.slice(6)}`;
      else formatted += `${rest.slice(0, 3)} ${rest.slice(3, 6)}-${rest.slice(6, 8)}-${rest.slice(8, 10)}`;
    }
    setPhone(formatted);
  }

  async function handleLogin() {
    if (!isValid) return;
    setLoading(true);
    setError('');

    const email = phoneToEmail(phone);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError('Неверный номер телефона или пароль.');
      setLoading(false);
      return;
    }

    if (data.user) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileData) {
        setProfile({
          userId: data.user.id,
          name: profileData.name,
          phone: profileData.phone,
          age: profileData.age,
          gender: profileData.gender,
          city: profileData.city,
          interests: profileData.interests ?? [],
          budgetKZT: profileData.budget_kzt ?? 0,
          simVerified: profileData.sim_verified ?? false,
          simId: profileData.sim_id ?? '',
          onboardingComplete: profileData.onboarding_complete ?? false,
        });

        if (profileData.onboarding_complete) {
          router.replace('/(onboarding)/login-verify');
        } else {
          router.replace('/(onboarding)/interests');
        }
      } else {
        router.replace('/(onboarding)/interests');
      }
    }

    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>← Назад</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Добро пожаловать</Text>
          <Text style={styles.subtitle}>Войдите в свой аккаунт BirgeBuy</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Телефон</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={handlePhone}
              keyboardType="phone-pad"
              placeholder="+7 XXX XXX-XX-XX"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Пароль</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Ваш пароль"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={!isValid || loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Войти</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerLink} onPress={() => router.push('/(onboarding)/register')}>
            <Text style={styles.registerLinkText}>Нет аккаунта? <Text style={styles.registerLinkBold}>Зарегистрироваться</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: {
    flexGrow: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    padding: spacing.xl,
    paddingTop: 60,
  },
  backBtn: { marginBottom: 24 },
  backText: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 32 },
  field: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 },
  input: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.textPrimary,
    minHeight: 48,
    justifyContent: 'center',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { fontSize: 13, color: colors.danger },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    minHeight: 52,
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  registerLink: { alignItems: 'center', paddingVertical: 16 },
  registerLinkText: { fontSize: 14, color: colors.textSecondary },
  registerLinkBold: { color: colors.primary, fontWeight: '700' },
});
