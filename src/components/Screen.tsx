import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native';
import { colors, WEB_MAX_WIDTH } from '../theme';

interface ScreenProps {
  children: React.ReactNode;
  style?: object;
  noPadding?: boolean;
}

export function Screen({ children, style, noPadding }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.container, !noPadding && styles.padding, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    backgroundColor: colors.background,
  },
  padding: {
    paddingHorizontal: 16,
  },
});
