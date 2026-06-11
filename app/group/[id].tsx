import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Platform, Modal,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { useGroupStore } from '../../src/store/groupStore';
import { PRODUCTS } from '../../src/data/products';
import { getCurrentPrice, formatKZT } from '../../src/logic/pricing';
import { GroupProgressBar } from '../../src/components/GroupProgressBar';
import { SimBadge } from '../../src/components/SimBadge';
import { colors, radii, shadow, spacing, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

const CONFETTI_EMOJIS: Array<{ name: string; size: number; left: string; top: string }> = [
  { name: 'party',       size: 36, left: '10%', top: '10%' },
  { name: 'sparkles',    size: 28, left: '25%', top: '20%' },
  { name: 'confetti',    size: 32, left: '40%', top: '8%'  },
  { name: 'purpleHeart', size: 24, left: '55%', top: '25%' },
  { name: 'bags',        size: 38, left: '70%', top: '12%' },
  { name: 'moneybag',    size: 30, left: '85%', top: '22%' },
];

function Confetti() {
  return (
    <View style={confettiStyles.overlay} pointerEvents="none">
      {CONFETTI_EMOJIS.map((e, i) => (
        <Emoji
          key={i}
          name={e.name}
          size={e.size}
          style={{ position: 'absolute', left: e.left as any, top: e.top as any }}
        />
      ))}
    </View>
  );
}

const confettiStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    pointerEvents: 'none',
  },
});

function useCountdown(deadline: string) {
  const [text, setText] = useState('');
  useEffect(() => {
    function update() {
      const diff = new Date(deadline).getTime() - Date.now();
      if (diff <= 0) { setText('Завершено'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setText(`${h}ч ${m}м ${s}с`);
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [deadline]);
  return text;
}

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { groups, joinGroup, simulateParticipant } = useGroupStore();
  const [showModal, setShowModal] = useState(false);
  const [collected, setCollected] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [savingsKZT, setSavingsKZT] = useState(0);

  const successScale = useSharedValue(0.8);
  const successOpacity = useSharedValue(0);
  const countdown = useCountdown(
    groups.find((g) => g.id === id)?.deadline ?? ''
  );

  const group = groups.find((g) => g.id === id);
  if (!group) {
    return <View style={styles.screen}><Text style={{ padding: 24 }}>Группа не найдена</Text></View>;
  }

  const product = PRODUCTS.find((p) => p.id === group.productId);
  if (!product) return null;

  const pr = getCurrentPrice(product, group.currentParticipants);
  const isCollected = group.currentParticipants >= group.minParticipants;

  function handleJoin() {
    const result = joinGroup(group!.id);
    setShowModal(false);
    setSavingsKZT(result.savingsKZT);
    if (result.collected) {
      setCollected(true);
      setShowConfetti(true);
      successScale.value = withSpring(1, { damping: 12 });
      successOpacity.value = withTiming(1, { duration: 400 });
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }

  function handleSimulate() {
    simulateParticipant(group!.id);
  }

  const successStyle = useAnimatedStyle(() => ({
    transform: [{ scale: successScale.value }],
    opacity: successOpacity.value,
  }));

  return (
    <View style={styles.screen}>
      {showConfetti && <Confetti />}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Collected state */}
          {(collected || isCollected) && (
            <Animated.View style={[styles.collectedBanner, successStyle]}>
              <Emoji name="party" size={32} style={styles.collectedEmoji} />
              <Text style={styles.collectedTitle}>Партия собрана!</Text>
              <Text style={styles.collectedPrice}>
                Новая цена: {formatKZT(pr.currentGroupPrice)}
              </Text>
              {savingsKZT > 0 && (
                <Text style={styles.collectedSavings}>
                  Вы сэкономили {formatKZT(savingsKZT)}
                </Text>
              )}
            </Animated.View>
          )}

          {/* Product name */}
          <Text style={styles.productTitle}>{product.title}</Text>

          {/* Progress */}
          <View style={styles.progressCard}>
            <GroupProgressBar
              current={group.currentParticipants}
              min={group.minParticipants}
              height={12}
            />
            <View style={styles.timerRow}>
              <Emoji name="stopwatch" size={14} />
              <Text style={styles.timer}>До конца: {countdown}</Text>
            </View>
          </View>

          {/* Economics */}
          <View style={styles.economicsCard}>
            <Text style={styles.cardTitle}>Экономика покупки</Text>
            <View style={styles.ecoRow}>
              <Text style={styles.ecoLabel}>Цена одиночной покупки</Text>
              <Text style={styles.ecoStrike}>{formatKZT(product.priceKZT)}</Text>
            </View>
            <View style={styles.ecoRow}>
              <Text style={styles.ecoLabel}>Ваша цена сейчас</Text>
              <Text style={styles.ecoValue}>{formatKZT(pr.currentGroupPrice)}</Text>
            </View>
            {pr.nextTier && (
              <View style={styles.ecoRow}>
                <Text style={styles.ecoLabel}>При {pr.nextTier.minParticipants}+ участниках</Text>
                <Text style={[styles.ecoValue, { color: colors.accent }]}>
                  {formatKZT(Math.round(product.priceKZT * (1 - pr.nextTier.discountPercent / 100) / 10) * 10)}
                </Text>
              </View>
            )}
            {pr.savingsKZT > 0 && (
              <View style={[styles.ecoRow, styles.savingsRow]}>
                <Text style={styles.savingsLabel}>Экономия</Text>
                <Text style={styles.savingsValue}>{formatKZT(pr.savingsKZT)}</Text>
              </View>
            )}
          </View>

          {/* Participants */}
          <View style={styles.participantsCard}>
            <Text style={styles.cardTitle}>
              Участники ({group.currentParticipants})
            </Text>
            {group.mockParticipants.map((p, i) => (
              <View key={i} style={styles.participantRow}>
                <View style={styles.participantAvatar}>
                  <Text style={styles.participantAvatarText}>
                    {p.name.slice(0, 1)}
                  </Text>
                </View>
                <Text style={styles.participantName}>{p.name}</Text>
                <Text style={styles.participantCity}>{p.city}</Text>
                <SimBadge small />
              </View>
            ))}
            {group.joinedByUser && (
              <View style={[styles.participantRow, styles.participantRowMe]}>
                <View style={[styles.participantAvatar, styles.participantAvatarMe]}>
                  <Text style={styles.participantAvatarText}>Я</Text>
                </View>
                <Text style={[styles.participantName, { color: colors.primary }]}>Вы</Text>
                <SimBadge small />
              </View>
            )}
          </View>

          {/* Simulator */}
          <TouchableOpacity style={styles.simulatorBtn} onPress={handleSimulate}>
            <View style={styles.simulatorInner}>
              <Emoji name="people" size={16} />
              <Text style={styles.simulatorText}>Симулировать присоединение участника</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      {!group.joinedByUser && (
        <View style={styles.bottomBar}>
          <View style={styles.bottomInner}>
            <TouchableOpacity
              style={styles.joinBtn}
              onPress={() => setShowModal(true)}
            >
              <Text style={styles.joinBtnText}>Присоединиться к группе</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Confirm modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Подтверждение вступления</Text>
            <View style={styles.modalEsim}>
              <View style={styles.modalEsimInner}>
                <Emoji name="check" size={16} />
                <Text style={styles.modalEsimText}>Подтверждено через eSIM</Text>
              </View>
            </View>
            <Text style={styles.modalNote}>
              Оплата спишется только после сбора партии.{'\n'}
              Ваша цена: {formatKZT(pr.currentGroupPrice)}
            </Text>
            <TouchableOpacity style={styles.modalConfirm} onPress={handleJoin}>
              <Text style={styles.modalConfirmText}>Вступить за {formatKZT(pr.currentGroupPrice)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalCancel} onPress={() => setShowModal(false)}>
              <Text style={styles.modalCancelText}>Отмена</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 120,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    paddingHorizontal: spacing.lg,
    paddingTop: 16,
  },
  collectedBanner: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.accent,
    ...shadow.card,
  },
  collectedEmoji: { marginBottom: 8 },
  collectedTitle: { fontSize: 22, fontWeight: '800', color: colors.accent, marginBottom: 4 },
  collectedPrice: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  collectedSavings: { fontSize: 14, color: colors.accent, marginTop: 4 },
  productTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 16,
    lineHeight: 26,
  },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 12,
    ...shadow.card,
  },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, justifyContent: 'flex-end' },
  timer: { fontSize: 12, color: colors.textSecondary },
  economicsCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 12,
    ...shadow.card,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
  ecoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ecoLabel: { fontSize: 13, color: colors.textSecondary },
  ecoStrike: { fontSize: 13, color: colors.strikethrough, textDecorationLine: 'line-through' },
  ecoValue: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  savingsRow: { borderBottomWidth: 0, marginTop: 4 },
  savingsLabel: { fontSize: 13, fontWeight: '700', color: colors.accent },
  savingsValue: { fontSize: 15, fontWeight: '800', color: colors.accent },
  participantsCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 12,
    ...shadow.card,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  participantRowMe: { backgroundColor: colors.primaryLight, marginHorizontal: -12, paddingHorizontal: 12, borderBottomWidth: 0 },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantAvatarMe: { backgroundColor: colors.accent },
  participantAvatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  participantName: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  participantCity: { fontSize: 11, color: colors.textMuted },
  simulatorBtn: {
    backgroundColor: colors.primaryLight,
    borderRadius: radii.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed' as any,
    borderColor: colors.primary,
    marginBottom: 24,
  },
  simulatorInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  simulatorText: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: Platform.OS === 'ios' ? 30 : 12,
    paddingTop: 12,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  bottomInner: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    paddingHorizontal: spacing.lg,
  },
  joinBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  joinBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalBox: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.xl,
    gap: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  modalEsim: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'center',
  },
  modalEsimInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalEsimText: { fontSize: 14, fontWeight: '700', color: colors.accent },
  modalNote: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalConfirm: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalConfirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalCancel: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: { fontSize: 15, color: colors.textSecondary },
});
