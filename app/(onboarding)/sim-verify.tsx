import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { firebaseAuth } from '../../src/lib/firebase';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';

type Step = 'send' | 'verify';

export default function SimVerifyScreen() {
  const router = useRouter();
  const { profile, setProfile } = useUserStore();
  const [step, setStep] = useState<Step>('send');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const confirmationRef = useRef<any>(null);

  const phoneForFirebase = '+' + profile.phone.replace(/\D/g, '');

  async function handleSendCode() {
    setLoading(true);
    setError('');
    try {
      const { RecaptchaVerifier, signInWithPhoneNumber } = await import('firebase/auth');
      const anchor = document.createElement('div');
      document.body.appendChild(anchor);
      const verifier = new RecaptchaVerifier(firebaseAuth, anchor, {
        size: 'invisible',
      });
      const confirmation = await signInWithPhoneNumber(firebaseAuth, phoneForFirebase, verifier);
      confirmationRef.current = confirmation;
      verifier.clear();
      anchor.remove();
      setStep('verify');
    } catch (e: any) {
      console.error('[Firebase Phone Auth error]', e?.code, e?.message);
      const code: string = e?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setError('Phone Auth не включён в Firebase Console. Перейдите: Authentication → Sign-in method → Phone → включить.');
      } else if (code === 'auth/invalid-phone-number') {
        setError('Неверный формат номера. Убедитесь что номер начинается с +7.');
      } else if (code === 'auth/too-many-requests') {
        setError('Слишком много попыток. Подождите несколько минут.');
      } else if (code === 'auth/unauthorized-domain') {
        setError('Домен не авторизован. Добавьте localhost в Firebase Console → Authentication → Settings → Authorized domains.');
      } else {
        setError(`Ошибка: ${code || e?.message || 'неизвестно'}`);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode() {
    if (!confirmationRef.current) return;
    setLoading(true);
    setError('');
    try {
      await confirmationRef.current.confirm(code);
      await firebaseAuth.signOut();
      setProfile({ simVerified: true });
      router.push('/(onboarding)/interests');
    } catch {
      setError('Неверный код. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.icon}>
          <Text style={styles.emoji}>📲</Text>
        </View>

        <Text style={styles.title}>Верификация номера</Text>
        <Text style={styles.subtitle}>
          {step === 'send'
            ? `Отправим SMS с кодом подтверждения на номер\n${profile.phone}`
            : 'Введите 6-значный код из SMS'}
        </Text>

        {step === 'verify' && (
          <TextInput
            style={styles.codeInput}
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="• • • • • •"
            placeholderTextColor={colors.textMuted}
            textAlign="center"
            autoFocus
          />
        )}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[
            styles.btn,
            (loading || (step === 'verify' && code.length < 6)) && styles.btnDisabled,
          ]}
          onPress={step === 'send' ? handleSendCode : handleVerifyCode}
          disabled={loading || (step === 'verify' && code.length < 6)}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnText}>
                {step === 'send' ? 'Отправить код' : 'Подтвердить'}
              </Text>
          }
        </TouchableOpacity>

        {step === 'verify' && !loading && (
          <TouchableOpacity
            style={styles.resendBtn}
            onPress={() => { setStep('send'); setCode(''); setError(''); confirmationRef.current = null; }}
          >
            <Text style={styles.resendText}>Отправить код повторно</Text>
          </TouchableOpacity>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            🔒 Верификация номера защищает групповые покупки от фейковых аккаунтов.
            {'\n'}В продакшене — прямая интеграция с оператором через eSIM.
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
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  emoji: { fontSize: 48 },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  codeInput: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 16,
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    width: '100%',
    marginBottom: 24,
    letterSpacing: 14,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 16,
    width: '100%',
  },
  errorText: { fontSize: 13, color: colors.danger },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
    minHeight: 52,
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  resendBtn: { marginTop: 16, paddingVertical: 8 },
  resendText: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  infoBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: radii.md,
    padding: spacing.md,
    width: '100%',
    marginTop: 'auto',
    marginBottom: spacing.lg,
  },
  infoText: { fontSize: 12, color: colors.primary, lineHeight: 18 },
  recaptcha: { position: 'absolute', bottom: 0, left: 0, width: 1, height: 1, opacity: 0 },
});
