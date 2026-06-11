import React, { useEffect, useState } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, Platform, Linking, Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PRODUCTS } from '../../src/data/products';
import { useGroupStore } from '../../src/store/groupStore';
import { getCurrentPrice, getPriceLadder, formatKZT } from '../../src/logic/pricing';
import { colors, radii, shadow, spacing, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

const SCREEN_W = Math.min(Dimensions.get('window').width, WEB_MAX_WIDTH);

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

function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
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

  const totalGroupSavings = pr.savingsKZT > 0 && group
    ? pr.savingsKZT * group.currentParticipants
    : 0;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Hero image */}
          <View style={styles.hero}>
            <Image
              source={{ uri: product.image }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.heroTopbar}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
                <Text style={styles.iconBtnText}>←</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Emoji name="bookmark" size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.body}>
            {/* Title */}
            <Text style={styles.title}>{product.title}</Text>
            <Text style={styles.titleOriginal}>{product.titleOriginal}</Text>

            {/* Rating */}
            <View style={styles.ratingRow}>
              <Emoji name="star" size={14} />
              <Text style={styles.ratingValue}>{product.rating}</Text>
              <Text style={styles.ratingDot}>·</Text>
              <Text style={styles.ratingCount}>{formatCount(product.reviewCount)} отзывов</Text>
              <Text style={styles.ratingDot}>·</Text>
              <Text style={styles.ratingCount}>{formatCount(product.ordersCount)} заказов</Text>
            </View>

            {/* Price ladder */}
            <View style={styles.ladder}>
              <Text style={styles.sectionTitle}>Лестница цен</Text>
              {ladder.map((step, i) => {
                const isActive = participants >= step.minParticipants &&
                  (i === ladder.length - 1 || participants < ladder[i + 1].minParticipants);
                return (
                  <View key={i} style={[styles.ladderRow, isActive && styles.ladderRowActive]}>
                    <Text style={[styles.ladderWho, isActive && styles.ladderWhoActive]}>
                      {step.label}
                    </Text>
                    <View style={styles.ladderPriceWrap}>
                      <Text style={[styles.ladderPrice, isActive && styles.ladderPriceActive]}>
                        {formatKZT(step.price)}
                      </Text>
                      {step.discountPercent > 0 && (
                        <View style={styles.ladderDisc}>
                          <Text style={styles.ladderDiscText}>−{step.discountPercent}%</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Group block */}
            {group && (
              <View style={styles.groupCard}>
                <View style={styles.groupHead}>
                  <Text style={styles.sectionTitle}>Активная группа</Text>
                  <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>
                      {group.currentParticipants} / {group.minParticipants}
                    </Text>
                  </View>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaKey}>Осталось</Text>
                  <Text style={styles.metaVal}>{countdown}</Text>
                </View>
                {group.participantsCity && (
                  <View style={styles.metaRow}>
                    <Text style={styles.metaKey}>Город</Text>
                    <Text style={styles.metaVal}>{group.participantsCity}</Text>
                  </View>
                )}
                <View style={styles.metaRow}>
                  <Text style={styles.metaKey}>Ваша цена</Text>
                  <Text style={styles.metaVal}>{formatKZT(pr.currentGroupPrice)}</Text>
                </View>
                {pr.savingsKZT > 0 && (
                  <View style={[styles.metaRow, styles.metaRowSavings]}>
                    <Text style={styles.metaKey}>Экономия</Text>
                    <Text style={styles.metaValSavings}>{formatKZT(pr.savingsKZT)}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Marketplace link */}
            <TouchableOpacity
              style={styles.mpBtn}
              onPress={() => Linking.openURL(product.originalUrl)}
            >
              <Text style={styles.mpBtnText}>
                Открыть на {product.marketplace} ↗
              </Text>
            </TouchableOpacity>

            {/* Payment */}
            <View style={styles.pay}>
              <Text style={styles.sectionTitle}>Оплата</Text>
              <View style={styles.payRow}>
                {['Kaspi', 'Halyk', 'Карта'].map((p) => (
                  <View key={p} style={styles.payChip}>
                    <Text style={styles.payChipText}>{p}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.payNote}>Средства списываются только после сбора всей партии</Text>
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
          <TouchableOpacity
            style={styles.btnGhost}
            onPress={() => Linking.openURL(product.originalUrl)}
          >
            <Text style={styles.btnGhostText}>Купить отдельно за {formatKZT(product.priceKZT)}</Text>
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
    paddingBottom: 140,
  },
  container: { width: '100%', maxWidth: WEB_MAX_WIDTH },

  hero: {
    position: 'relative',
    backgroundColor: colors.primaryLight,
  },
  heroImage: { width: '100%', height: 240 },
  heroTopbar: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: { fontSize: 16 },

  body: { padding: spacing.lg },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  titleOriginal: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  ratingStar: { fontSize: 14 },
  ratingValue: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  ratingDot: { fontSize: 13, color: colors.textMuted },
  ratingCount: { fontSize: 13, color: colors.textSecondary },

  ladder: { marginBottom: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, marginBottom: 10 },
  ladderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginBottom: 6,
  },
  ladderRowActive: {
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 0,
  },
  ladderWho: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  ladderWhoActive: { color: colors.primary },
  ladderPriceWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ladderPrice: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  ladderPriceActive: { color: colors.primary },
  ladderDisc: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ladderDiscText: { fontSize: 11, fontWeight: '800', color: colors.accent },

  groupCard: {
    marginTop: 18,
    marginBottom: 18,
    borderRadius: radii.md,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadow.card,
  },
  groupHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.xs,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  liveText: { fontSize: 11, fontWeight: '800', color: colors.accent },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaRowSavings: { borderBottomWidth: 0 },
  metaKey: { fontSize: 13, color: colors.textSecondary },
  metaVal: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  metaValSavings: { fontSize: 13, fontWeight: '700', color: colors.accent },

  mpBtn: {
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  mpBtnText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },

  pay: { marginBottom: 20 },
  payRow: { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  payChip: {
    backgroundColor: colors.card,
    borderRadius: radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  payChipText: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  payNote: { fontSize: 12, color: colors.textMuted },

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
    gap: 8,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  btnGhost: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: 11,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  btnGhostText: { color: colors.textPrimary, fontSize: 13, fontWeight: '700' },
});
