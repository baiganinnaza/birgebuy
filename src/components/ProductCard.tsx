import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScoredProduct } from '../logic/recommendations';
import { getCurrentPrice, formatKZT } from '../logic/pricing';
import { colors, radii, shadow, spacing } from '../theme';

const MARKETPLACE_COLORS: Record<string, string> = {
  AliExpress: colors.aliexpress,
  Amazon: colors.amazon,
  Temu: colors.temu,
  eBay: colors.ebay,
  Zalando: colors.zalando,
  ASOS: colors.asos,
  Taobao: colors.taobao,
  Pinduoduo: colors.pinduoduo,
};

interface ProductCardProps {
  item: ScoredProduct;
}

export function ProductCard({ item }: ProductCardProps) {
  const router = useRouter();
  const { product, group } = item;
  const participants = group?.currentParticipants ?? 0;
  const priceResult = getCurrentPrice(product, participants);

  const isComplete = group ? group.currentParticipants >= group.minParticipants : false;
  const remaining = group ? group.minParticipants - group.currentParticipants : 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/product/${product.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={[styles.srcTag, { backgroundColor: MARKETPLACE_COLORS[product.marketplace] ?? '#888' }]}>
          <Text style={styles.srcTagText}>{product.marketplace}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{product.title}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceOld}>{formatKZT(priceResult.individualPrice)}</Text>
          <Text style={styles.priceNew}>{formatKZT(priceResult.currentGroupPrice)}</Text>
          {priceResult.savingsPercent > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>−{priceResult.savingsPercent}%</Text>
            </View>
          )}
        </View>

        {group && (
          <>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>
                {group.currentParticipants} / {group.minParticipants}
              </Text>
              {isComplete ? (
                <Text style={styles.stateComplete}>Собрано</Text>
              ) : (
                <Text style={styles.stateMore}>ещё {remaining}</Text>
              )}
            </View>
            <View style={[styles.progressTrack, isComplete && styles.progressTrackFull]}>
              <View
                style={[
                  styles.progressFill,
                  isComplete && styles.progressFillComplete,
                  { width: `${Math.min(group.currentParticipants / group.minParticipants, 1) * 100}%` as any },
                ]}
              />
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  imageWrap: {
    position: 'relative',
    backgroundColor: colors.primaryLight,
  },
  image: {
    width: '100%',
    height: 150,
  },
  srcTag: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.xs,
  },
  srcTagText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  body: {
    padding: 14,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
    lineHeight: 22,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  priceOld: {
    fontSize: 13,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  priceNew: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  discountBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.xs,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accent,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  stateComplete: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent,
  },
  stateMore: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
  },
  progressTrack: {
    height: 6,
    borderRadius: radii.xs,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressTrackFull: {},
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.xs,
  },
  progressFillComplete: {
    backgroundColor: colors.accent,
  },
});
