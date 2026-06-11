import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { colors, radii } from '../theme';

interface GroupProgressBarProps {
  current: number;
  min: number;
  showLabels?: boolean;
  height?: number;
}

export function GroupProgressBar({ current, min, showLabels = true, height = 8 }: GroupProgressBarProps) {
  const progress = useSharedValue(0);
  const ratio = Math.min(current / min, 1);

  useEffect(() => {
    progress.value = withTiming(ratio, { duration: 700 });
  }, [ratio, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const isComplete = current >= min;

  return (
    <View>
      {showLabels && (
        <View style={styles.labelsRow}>
          <Text style={styles.label}>
            {current} / {min} участников
          </Text>
          {isComplete ? (
            <Text style={styles.complete}>Собрано!</Text>
          ) : (
            <Text style={styles.remaining}>ещё {min - current}</Text>
          )}
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.fill,
            { height },
            barStyle,
            isComplete && styles.fillComplete,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  remaining: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  complete: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: '700',
  },
  track: {
    backgroundColor: colors.border,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
  },
  fillComplete: {
    backgroundColor: colors.accent,
  },
});
