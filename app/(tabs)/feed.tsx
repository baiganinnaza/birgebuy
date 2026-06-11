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
import { colors, spacing, radii, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

function Section({ title, items }: { title: string; items: ScoredProduct[] }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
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

  const initials = profile.name
    ? profile.name.slice(0, 1).toUpperCase()
    : '?';

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.greet}>
            <View style={styles.greetAvatar}>
              <Text style={styles.greetAvatarText}>{initials}</Text>
            </View>
            <View>
              <Text style={styles.greetName}>
                Привет, {profile.name || 'покупатель'}
              </Text>
              {profile.city ? (
                <View style={styles.greetLocRow}>
                  <Emoji name="pin" size={13} />
                  <Text style={styles.greetLoc}>{profile.city}</Text>
                </View>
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
              <Section title="Подобрано для вас" items={forYou} />
              <Section title="Горячие группы рядом" items={hotNearby} />
              <Section title="Почти собраны" items={almostReady} />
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
  greet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: Platform.OS === 'web' ? 20 : 56,
    paddingBottom: 4,
    marginBottom: 4,
  },
  greetAvatar: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  greetName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  greetLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  greetLoc: {
    fontSize: 13,
    color: colors.textMuted,
  },
  section: { marginBottom: 8 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
  },
});
