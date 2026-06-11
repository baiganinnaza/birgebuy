import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii } from '../theme';
import { formatKZT } from '../logic/pricing';

interface PriceBadgeProps {
  individualPrice: number;
  groupPrice: number;
  savingsPercent: number;
}

export function PriceBadge({ individualPrice, groupPrice, savingsPercent }: PriceBadgeProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.strike}>{formatKZT(individualPrice)}</Text>
      <Text style={styles.groupPrice}>{formatKZT(groupPrice)}</Text>
      {savingsPercent > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>−{savingsPercent}%</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  strike: {
    fontSize: 12,
    color: colors.strikethrough,
    textDecorationLine: 'line-through',
  },
  groupPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent,
  },
  badge: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
});
