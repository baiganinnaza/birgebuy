import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../src/store/userStore';
import { firebaseAuth } from '../../src/lib/firebase';
import { colors, radii, spacing, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

// ── Persistent reCAPTCHA anchor ────────────────────────────────────────────
// Created once at module level, never removed from the DOM.
// reCAPTCHA's internal timers keep referencing this element even after
// signInWithPhoneNumber resolves — removing it causes "Cannot read ... null".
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

const CODE_LETTER_SPACING = 10;

export default function LoginVerifyScreen() {
  const router = useRouter();
  const { profile } = useUserStore();
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const confirmationRef = useRef<any>(null);

  useEffect(() => {
    sendCode();
  }, []);

  const phoneForFirebase = '+' + profile.phone.replace(/\D/g, '');

  async function sendCode() {
    setSending(true);
    setError('');
    try {
      const { RecaptchaVerifier, signInWithPhoneNumber } = await import('firebase/auth');
      const anchor = getRcAnchor();
      const verifier = new RecaptchaVerifier(firebaseAuth, anchor, { size: 'invisible' });
      const confirmation = await signInWithPhoneNumber(firebaseAuth, phoneForFirebase, verifier);
      confirmationRef.current = confirmation;
      // Clear the widget from the anchor (safe here — work is done).
      // The anchor itself stays in the DOM forever so reCAPTCHA timers don't crash.
      try { verifier.clear(); } catch {}
      setSent(true);
    } catch (e: any) {
      console.error('[Firebase login-verify error]', e?.code, e?.message);
      const errCode: string = e?.code ?? '';
      if (errCode === 'auth/operation-not-allowed') {
        setError('Phone Auth не включён в Firebase Console.');
      } else if (errCode === 'auth/too-many-requests') {
        setError('Слишком много попыток. Подождите несколько минут.');
      } else if (errCode === 'auth/unauthorized-domain') {
        setError('Домен не авторизован в Firebase Console.');
      } else {
        setError(`Ошибка отправки SMS: ${errCode || e?.message || 'неизвестно'}`);
      }
    } finally {
      setSending(false);
    }
  }

  async function handleVerify() {
    if (!confirmationRef.current || code.length < 6) return;
    setLoading(true);
    setError('');
    try {
      await confirmationRef.current.confirm(code);
      await firebaseAuth.signOut();
      router.replace('/(tabs)/feed');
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
          <Emoji name="lockKey" size={48} />
        </View>

        <Text style={styles.title}>Подтверждение входа</Text>

        {sending ? (
          <View style={styles.sendingWrap}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.sendingText}>Отправляем код на {profile.phone}…</Text>
          </View>
        ) : (
          <Text style={styles.subtitle}>
            {sent
              ? `Код отправлен на номер\n${profile.phone}`
              : `Введите код для номера\n${profile.phone}`}
          </Text>
        )}

        {!sending && (
          <TextInput
            style={styles.codeInput}
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="• • • • • •"
            placeholderTextColor={colors.textMuted}
            autoFocus
            editable={!loading}
          />
        )}

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {!sending && (
          <TouchableOpacity
            style={[styles.btn, (loading || code.length < 6) && styles.btnDisabled]}
            onPress={handleVerify}
            disabled={loading || code.length < 6}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Подтвердить</Text>
            }
          </TouchableOpacity>
        )}

        {!sending && !loading && (
          <TouchableOpacity
            style={styles.resendBtn}
            onPress={() => { setCode(''); setSent(false); confirmationRef.current = null; sendCode(); }}
          >
            <Text style={styles.resendText}>Отправить код повторно</Text>
          </TouchableOpacity>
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
    paddingTop: 80,
    alignItems: 'center',
  },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Spectral_700Bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  sendingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
  },
  sendingText: { fontSize: 14, color: colors.textSecondary },
  subtitle: {
    fontFamily: 'GolosText_400Regular',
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
    paddingLeft: CODE_LETTER_SPACING,
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    width: '100%',
    marginBottom: 24,
    letterSpacing: CODE_LETTER_SPACING,
    textAlign: 'center',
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
  btnText: { color: '#fff', fontSize: 17, fontFamily: 'GolosText_600SemiBold' },
  resendBtn: { marginTop: 16, paddingVertical: 8 },
  resendText: { fontSize: 14, color: colors.primary, fontFamily: 'GolosText_600SemiBold' },
});
