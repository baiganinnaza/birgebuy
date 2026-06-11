import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Platform, KeyboardAvoidingView, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { CITIES } from '../../src/data/cities';
import { supabase, phoneToEmail } from '../../src/lib/supabase';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';

const GENDERS = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
  { value: 'other', label: 'Другой' },
] as const;

export default function RegisterScreen() {
  const router = useRouter();
  const setProfile = useUserStore((s) => s.setProfile);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+7');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('other');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showCities, setShowCities] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid =
    name.trim().length >= 2 &&
    phone.replace(/\D/g, '').length === 11 &&
    Number(age) >= 14 &&
    Number(age) <= 99 &&
    city.length > 0 &&
    password.length >= 6;

  function handlePhone(val: string) {
    const digits = val.replace(/\D/g, '');
    let formatted = '+7';
    if (digits.length > 1) {
      const rest = digits.slice(1);
      if (rest.length <= 3) formatted += ' ' + rest;
      else if (rest.length <= 6) formatted += ` ${rest.slice(0, 3)} ${rest.slice(3)}`;
      else if (rest.length <= 8) formatted += ` ${rest.slice(0, 3)} ${rest.slice(3, 6)}-${rest.slice(6)}`;
      else formatted += ` ${rest.slice(0, 3)} ${rest.slice(3, 6)}-${rest.slice(6, 8)}-${rest.slice(8, 10)}`;
    }
    setPhone(formatted);
  }

  async function handleNext() {
    if (!isValid) return;
    setLoading(true);
    setError('');

    const email = phoneToEmail(phone);
    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });

    if (signUpError) {
      if (signUpError.message.toLowerCase().includes('already registered') ||
          signUpError.message.toLowerCase().includes('already been registered')) {
        setError('Аккаунт с этим номером уже существует.');
      } else {
        setError(signUpError.message);
      }
      setLoading(false);
      return;
    }

    if (data.user) {
      setProfile({
        userId: data.user.id,
        name: name.trim(),
        phone,
        age: Number(age),
        gender,
        city,
      });
      router.push('/(onboarding)/sim-verify');
    }

    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <Text style={styles.title}>Расскажите о себе</Text>
          <Text style={styles.subtitle}>Это поможет подобрать лучшие предложения</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Имя</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ваше имя"
              placeholderTextColor={colors.textMuted}
            />
          </View>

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
            <Text style={styles.label}>Возраст</Text>
            <TextInput
              style={[styles.input, styles.inputShort]}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholder="Например, 28"
              placeholderTextColor={colors.textMuted}
              maxLength={2}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Пол</Text>
            <View style={styles.genderRow}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.value}
                  style={[styles.genderBtn, gender === g.value && styles.genderBtnActive]}
                  onPress={() => setGender(g.value)}
                >
                  <Text style={[styles.genderBtnText, gender === g.value && styles.genderBtnTextActive]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Город</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowCities(!showCities)}
            >
              <Text style={city ? styles.citySelected : styles.cityPlaceholder}>
                {city || 'Выберите город'}
              </Text>
            </TouchableOpacity>
            {showCities && (
              <View style={styles.cityList}>
                {CITIES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={styles.cityItem}
                    onPress={() => { setCity(c); setShowCities(false); }}
                  >
                    <Text style={[styles.cityItemText, city === c && styles.cityItemActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Пароль</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Минимум 6 символов"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              {error.includes('уже существует') && (
                <TouchableOpacity onPress={() => router.push('/(onboarding)/login')}>
                  <Text style={styles.errorLink}>Войти в аккаунт →</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
            onPress={handleNext}
            disabled={!isValid || loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Далее</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(onboarding)/login')}>
            <Text style={styles.loginLinkText}>
              Уже есть аккаунт? <Text style={styles.loginLinkBold}>Войти</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.card },
  scroll: {
    flexGrow: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    padding: spacing.xl,
    paddingTop: 60,
    backgroundColor: colors.card,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 4, letterSpacing: -0.4 },
  subtitle: { fontSize: 13, color: colors.textMuted, marginBottom: 22 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, marginBottom: 6 },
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
  inputShort: { width: 180 },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  genderBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  genderBtnText: { fontSize: 13, color: colors.textSecondary, fontWeight: '700' },
  genderBtnTextActive: { color: '#fff' },
  citySelected: { fontSize: 15, color: colors.textPrimary },
  cityPlaceholder: { fontSize: 15, color: colors.textMuted },
  cityList: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
    maxHeight: 200,
    overflow: 'scroll' as any,
  },
  cityItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cityItemText: { fontSize: 14, color: colors.textPrimary },
  cityItemActive: { color: colors.primary, fontWeight: '700' },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 16,
    gap: 6,
  },
  errorText: { fontSize: 13, color: colors.danger },
  errorLink: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    minHeight: 52,
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  loginLink: { alignItems: 'center', paddingVertical: 16 },
  loginLinkText: { fontSize: 14, color: colors.textSecondary },
  loginLinkBold: { color: colors.primary, fontWeight: '700' },
});
