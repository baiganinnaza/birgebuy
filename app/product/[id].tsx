import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PRODUCTS } from '../../src/data/products';
import { useGroupStore } from '../../src/store/groupStore';
import { getCurrentPrice, getPriceLadder, formatKZT } from '../../src/logic/pricing';
import { GroupProgressBar } from '../../src/components/GroupProgressBar';
import { colors, radii, shadow, spacing, WEB_MAX_WIDTH } from '../../src/theme';

const MARKETPLACE_COLORS: Record<string, string> = {
  AliExpress: colors.aliexpress,
  Amazon: colors.amazon,
  Temu: colors.temu,
};

function useCountdown(deadline: string) {
  const [text, setText] = useState('');
  useEffect(() => {
    function update() {
      const diff = new Date(deadline).getTime() - Date.now();
      if (diff <= 0) { setText('Завершено'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setText(`${h}ч ${m}м`);
    }
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, [deadline]);
  return text;
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const groups = useGroupStore((s) => s.groups);

  const product = PRODUCTS.find((p) => p.id === id);
  const group = groups.find((g) => g.productId === id);
  const countdown = useCountdown(group?.deadline ?? '');

  if (!product) {
    return (
      <View style={styles.screen}>
        <Text style={{ padding: 24 }}>Товар не найден</Text>
      </View>
    );
  }

  const participants = group?.currentParticipants ?? 0;
  const pr = getCurrentPrice(product, participants);
  const ladder = getPriceLadder(product);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Image */}
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />

          {/* Marketplace badge */}
          <View style={[styles.marketplaceBadge, { backgroundColor: MARKETPLACE_COLORS[product.marketplace] }]}>
            <Text style={styles.marketplaceText}>{product.marketplace}</Text>
          </View>

          <View style={styles.body}>
            {/* Title */}
            <Text style={styles.title}>{product.title}</Text>
            {product.titleOriginal && (
              <Text style={styles.titleOriginal}>
                {product.titleOriginal} — локализовано с {product.marketplace}
              </Text>
            )}

            {/* Rating */}
            <View style={styles.ratingRow}>
              <Text style={styles.rating}>⭐ {product.rating}</Text>
              <Text style={styles.orders}>{product.ordersCount.toLocaleString()} заказов</Text>
            </View>

            {/* Description */}
            <Text style={styles.description}>{product.description}</Text>

            {/* Price ladder */}
            <Text style={styles.sectionTitle}>Лестница цен</Text>
            <View style={styles.ladder}>
              {ladder.map((step, i) => {
                const isActive = participants >= step.minParticipants &&
                  (i === ladder.length - 1 || participants < ladder[i + 1].minParticipants);
                return (
                  <View key={i} style={[styles.ladderStep, isActive && styles.ladderStepActive]}>
                    <Text style={[styles.ladderLabel, isActive && styles.ladderLabelActive]}>
                      {step.label}
                    </Text>
                    <Text style={[styles.ladderPrice, isActive && styles.ladderPriceActive]}>
                      {formatKZT(step.price)}
                    </Text>
                    {step.discountPercent > 0 && (
                      <Text style={styles.ladderDiscount}>−{step.discountPercent}%</Text>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Group block */}
            {group && (
              <View style={styles.groupBlock}>
                <Text style={styles.sectionTitle}>Активная группа</Text>
                <GroupProgressBar current={group.currentParticipants} min={group.minParticipants} />
                <View style={styles.groupMeta}>
                  <Text style={styles.groupDeadline}>⏱ Осталось: {countdown}</Text>
                  {group.participantsCity && (
                    <Text style={styles.groupCity}>📍 {group.participantsCity}</Text>
                  )}
                </View>
                <View style={styles.savingsBox}>
                  <View style={styles.savingsItem}>
                    <Text style={styles.savingsLabel}>Ваша цена сейчас</Text>
                    <Text style={styles.savingsValue}>{formatKZT(pr.currentGroupPrice)}</Text>
                  </View>
                  {pr.nextTier && (
                    <View style={styles.savingsItem}>
                      <Text style={styles.savingsLabel}>При {pr.nextTier.minParticipants}+ участниках</Text>
                      <Text style={[styles.savingsValue, { color: colors.accent }]}>
                        {formatKZT(Math.round(product.priceKZT * (1 - pr.nextTier.discountPercent / 100) / 10) * 10)}
                      </Text>
                    </View>
                  )}
                  {pr.savingsKZT > 0 && (
                    <View style={styles.savingsItem}>
                      <Text style={styles.savingsLabel}>Экономия</Text>
                      <Text style={[styles.savingsValue, { color: colors.accent }]}>
                        {formatKZT(pr.savingsKZT)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Payment */}
            <View style={styles.paymentBlock}>
              <Text style={styles.sectionTitle}>Способы оплаты</Text>
              <View style={styles.paymentRow}>
                {['Kaspi', 'Halyk', 'Карта'].map((p) => (
                  <View key={p} style={styles.paymentChip}>
                    <Text style={styles.paymentText}>{p}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.paymentNote}>Оплата спишется только после сбора партии</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom buttons */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => group && router.push(`/group/${group.id}`)}
            disabled={!group}
          >
            <Text style={styles.btnPrimaryText}>
              {group ? 'Присоединиться к группе' : 'Нет активной группы'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnSecondary}>
            <Text style={styles.btnSecondaryText}>Купить отдельно</Text>
          </TouchableOpacity>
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
  scroll: {
    flexGrow: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
    paddingBottom: 120,
  },
  container: { width: '100%', maxWidth: WEB_MAX_WIDTH },
  image: { width: '100%', height: 280 },
  marketplaceBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  marketplaceText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  body: { padding: spacing.lg },
  title: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, marginBottom: 4, lineHeight: 28 },
  titleOriginal: { fontSize: 12, color: colors.textMuted, marginBottom: 12 },
  ratingRow: { flexDirection: 'row', gap: 12, marginBottom: 12, alignItems: 'center' },
  rating: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  orders: { fontSize: 13, color: colors.textSecondary },
  description: { fontSize: 14, color: colors.textSecondary, lineHeight: 22, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  ladder: { gap: 8, marginBottom: 20 },
  ladderStep: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  ladderStepActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  ladderLabel: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, flex: 1 },
  ladderLabelActive: { color: colors.primary },
  ladderPrice: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  ladderPriceActive: { color: colors.primary },
  ladderDiscount: { fontSize: 12, color: colors.accent, fontWeight: '700', marginLeft: 8 },
  groupBlock: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 20,
    ...shadow.card,
  },
  groupMeta: { flexDirection: 'row', gap: 16, marginTop: 10, marginBottom: 12 },
  groupDeadline: { fontSize: 12, color: colors.textSecondary },
  groupCity: { fontSize: 12, color: colors.textSecondary },
  savingsBox: { gap: 8, marginTop: 4 },
  savingsItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  savingsLabel: { fontSize: 13, color: colors.textSecondary },
  savingsValue: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  paymentBlock: { marginBottom: 20 },
  paymentRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  paymentChip: {
    backgroundColor: colors.card,
    borderRadius: radii.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  paymentNote: { fontSize: 12, color: colors.textMuted },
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
    gap: 10,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  btnSecondary: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnSecondaryText: { color: colors.primary, fontSize: 15, fontWeight: '600' },
});
