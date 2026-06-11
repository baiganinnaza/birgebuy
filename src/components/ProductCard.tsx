import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScoredProduct } from '../logic/recommendations';
import { getCurrentPrice, formatKZT } from '../logic/pricing';
import { GroupProgressBar } from './GroupProgressBar';
import { colors, radii, shadow } from '../theme';

const MARKETPLACE_COLORS: Record<string, string> = {
  AliExpress: colors.aliexpress,
  Amazon: colors.amazon,
  Temu: colors.temu,
};

interface ProductCardProps {
  item: ScoredProduct;
}

export function ProductCard({ item }: ProductCardProps) {
  const router = useRouter();
  const { product, group, reasonLabel } = item;
  const participants = group?.currentParticipants ?? 0;
  const priceResult = getCurrentPrice(product, participants);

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
        <View style={[styles.marketplaceBadge, { backgroundColor: MARKETPLACE_COLORS[product.marketplace] }]}>
          <Text style={styles.marketplaceText}>{product.marketplace}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{product.title}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.strikePrice}>{formatKZT(priceResult.individualPrice)}</Text>
          <Text style={styles.groupPrice}>{formatKZT(priceResult.currentGroupPrice)}</Text>
          {priceResult.savingsPercent > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>−{priceResult.savingsPercent}%</Text>
            </View>
          )}
        </View>

        {group && (
          <View style={styles.progressWrap}>
            <GroupProgressBar
              current={group.currentParticipants}
              min={group.minParticipants}
              height={6}
            />
          </View>
        )}

        {reasonLabel ? (
          <View style={styles.reasonBadge}>
            <Text style={styles.reasonText}>💡 {reasonLabel}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    marginBottom: 12,
    overflow: 'hidden',
    ...shadow.card,
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 160,
  },
  marketplaceBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  marketplaceText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  body: {
    padding: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
    lineHeight: 20,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  strikePrice: {
    fontSize: 12,
    color: colors.strikethrough,
    textDecorationLine: 'line-through',
  },
  groupPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent,
  },
  discountBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  progressWrap: {
    marginBottom: 8,
  },
  reasonBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 2,
  },
  reasonText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
});
