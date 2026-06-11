import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useUserStore } from '../../src/store/userStore';
import { firebaseAuth } from '../../src/lib/firebase';
import { colors, radii, spacing, typography, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

// Persistent reCAPTCHA anchor — never removed from DOM (prevents recaptcha timer crashes)
let _rcAnchor: HTMLDivElement | null = null;
function getRcAnchor(): HTMLDivElement {
  if (typeof document === 'undefined') return null as any;
  if (!_rcAnchor || !document.body.contains(_rcAnchor)) {
    _rcAnchor = document.createElement('div');
    _rcAnchor.style.cssText =
      'position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    document.body.appendChild(_rcAnchor);
  }
  return _rcAnchor;
}

type Step = 'send' | 'verify';

const CODE_LETTER_SPACING = 10;

export default function SimVerifyScreen() {
  const router = useRouter();
  const { profile, setProfile } = useUserStore();
  const [step, setStep] = useState<Step>('send');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const confirmationRef = useRef<any>(null);

  const phone = profile.phone || '';

  async function handleSendCode() {
    setLoading(true);
    setError('');
    try {
      const { RecaptchaVerifier, signInWithPhoneNumber } = await import('firebase/auth');
      const anchor = getRcAnchor();
      const verifier = new RecaptchaVerifier(firebaseAuth, anchor, { size: 'invisible' });
      const phoneForFirebase = '+' + phone.replace(/\D/g, '');
      const confirmation = await signInWithPhoneNumber(firebaseAuth, phoneForFirebase, verifier);
      confirmationRef.current = confirmation;
      try { verifier.clear(); } catch {}
      setStep('verify');
    } catch (e: any) {
      const errCode: string = e?.code ?? '';
      if (errCode === 'auth/operation-not-allowed')    setError('Phone Auth не включён в Firebase Console.');
      else if (errCode === 'auth/invalid-phone-number') setError('Неверный формат номера. Должен начинаться с +7.');
      else if (errCode === 'auth/too-many-requests')    setError('Слишком много попыток. Подождите несколько минут.');
      else if (errCode === 'auth/unauthorized-domain')  setError('Домен не авторизован в Firebase Console.');
      else setError(`Ошибка: ${errCode || e?.message || 'неизвестно'}`);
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

  const ctaDisabled = loading || (step === 'verify' && code.length < 6);

  return (
    <View style={styles.screen}>
      <View style={styles.container}>

        <View style={styles.iconWrap}>
          <Emoji name="phone" size={36} />
        </View>

        <Text style={styles.title}>Подтверждение номера</Text>

        {step === 'send' ? (
          <Text style={styles.subtitle}>
            Отправим SMS с кодом на{'\n'}
            <Text style={styles.phone}>{phone}</Text>
          </Text>
        ) : (
          <Text style={styles.subtitle}>
            Код отправлен на{'\n'}
            <Text style={styles.phone}>{phone}</Text>
          </Text>
        )}

        {step === 'verify' && (
          <TextInput
            style={styles.codeInput}
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="• • • • • •"
            placeholderTextColor={colors.textMuted}
            autoFocus
          />
        )}

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.spacer} />

        <TouchableOpacity
          style={[styles.btn, ctaDisabled && styles.btnDisabled]}
          onPress={step === 'send' ? handleSendCode : handleVerifyCode}
          disabled={ctaDisabled}
          activeOpacity={0.82}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={styles.btnInner}>
              <Text style={styles.btnText}>
                {step === 'send' ? 'Получить код' : 'Подтвердить'}
              </Text>
              <ArrowRight size={18} color="#fff" strokeWidth={2.5} />
            </View>
          )}
        </TouchableOpacity>

        {step === 'verify' && !loading && (
          <TouchableOpacity
            style={styles.resendBtn}
            onPress={() => { setStep('send'); setCode(''); setError(''); confirmationRef.current = null; }}
          >
            <Text style={styles.resendText}>Отправить код повторно</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.hint}>
          Номер используется только для защиты аккаунта
        </Text>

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
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: radii.xl,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    ...typography.bodyMuted,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 28,
  },
  phone: {
    fontFamily: 'GolosText_600SemiBold',
    color: colors.textPrimary,
  },
  codeInput: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 16,
    paddingLeft: CODE_LETTER_SPACING,
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    width: '100%',
    marginBottom: 14,
    letterSpacing: CODE_LETTER_SPACING,
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 14,
    width: '100%',
  },
  errorText: { ...typography.caption, color: colors.danger },
  spacer: { flex: 1 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 54,
    marginBottom: 4,
  },
  btnDisabled: { opacity: 0.45 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { fontFamily: 'GolosText_600SemiBold', fontSize: 16, color: '#fff' },
  resendBtn: { marginTop: 14, paddingVertical: 8 },
  resendText: { fontFamily: 'GolosText_500Medium', fontSize: 14, color: colors.primary },
  hint: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
});
