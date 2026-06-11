import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  StyleSheet, Platform,
} from 'react-native';
import { useUserStore } from '../../src/store/userStore';
import { useGroupStore } from '../../src/store/groupStore';
import { PRODUCTS } from '../../src/data/products';
import { buildFeedSections, ScoredProduct } from '../../src/logic/recommendations';
import { ProductCard } from '../../src/components/ProductCard';
import { ProductCardSkeleton } from '../../src/components/Skeleton';
import { colors, spacing, WEB_MAX_WIDTH } from '../../src/theme';

function Section({ title, items }: { title: string; items: ScoredProduct[] }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.map((item) => (
        <ProductCard key={item.product.id} item={item} />
      ))}
    </View>
  );
}

export default function FeedScreen() {
  const profile = useUserStore((s) => s.profile);
  const groups = useGroupStore((s) => s.groups);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [noise, setNoise] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setNoise(Math.random() * 0.5);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  const { forYou, hotNearby, almostReady } = buildFeedSections(
    PRODUCTS,
    profile,
    groups,
    noise
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>
                Привет, {profile.name || 'покупатель'}! 👋
              </Text>
              {profile.city ? (
                <Text style={styles.cityBadgeText}>📍 {profile.city}</Text>
              ) : null}
            </View>
          </View>

          {loading ? (
            <>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </>
          ) : (
            <>
              <Section title="⭐ Подобрано для вас" items={forYou} />
              <Section title="🔥 Горячие группы рядом" items={hotNearby} />
              <Section title="⚡ Почти собраны" items={almostReady} />
            </>
          )}
        </View>
      </ScrollView>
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
    paddingBottom: 32,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    paddingHorizontal: spacing.lg,
  },
  header: {
    paddingTop: Platform.OS === 'web' ? 24 : 60,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  cityBadgeText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  section: { marginBottom: 8 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
    marginTop: 8,
  },
});
