import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radii } from '../theme';

interface SimBadgeProps {
  small?: boolean;
}

export function SimBadge({ small }: SimBadgeProps) {
  return (
    <View style={[styles.badge, small && styles.small]}>
      <Text style={[styles.text, small && styles.textSmall]}>eSIM ✓</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  small: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
  textSmall: {
    fontSize: 10,
  },
});
