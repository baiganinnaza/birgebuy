import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGroupStore } from '../../src/store/groupStore';
import { PRODUCTS } from '../../src/data/products';
import { getCurrentPrice, formatKZT } from '../../src/logic/pricing';
import { GroupProgressBar } from '../../src/components/GroupProgressBar';
import { colors, radii, shadow, spacing, WEB_MAX_WIDTH } from '../../src/theme';

function useCountdown(deadline: string) {
  const [text, setText] = useState('');
  useEffect(() => {
    function update() {
      const diff = new Date(deadline).getTime() - Date.now();
      if (diff <= 0) { setText('Завершено'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setText(`${h}ч ${m}м ${s}с`);
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [deadline]);
  return text;
}

function GroupCard({ groupId }: { groupId: string }) {
  const router = useRouter();
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const countdown = useCountdown(group?.deadline ?? '');

  if (!group) return null;
  const product = PRODUCTS.find((p) => p.id === group.productId);
  if (!product) return null;
  const pr = getCurrentPrice(product, group.currentParticipants);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/group/${group.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>{product.title}</Text>
        {group.joinedByUser && (
          <View style={styles.joinedBadge}><Text style={styles.joinedText}>✓ Вступил</Text></View>
        )}
      </View>
      <GroupProgressBar
        current={group.currentParticipants}
        min={group.minParticipants}
      />
      <View style={styles.cardFooter}>
        <Text style={styles.price}>{formatKZT(pr.currentGroupPrice)}</Text>
        <Text style={styles.timer}>⏱ {countdown}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function GroupsScreen() {
  const groups = useGroupStore((s) => s.groups);
  const router = useRouter();

  const myGroups = groups.filter((g) => g.joinedByUser);
  const activeGroups = groups.filter((g) => !g.joinedByUser);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.pageTitle}>Групповые покупки</Text>

          <Text style={styles.sectionTitle}>Мои группы</Text>
          {myGroups.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🛍️</Text>
              <Text style={styles.emptyTitle}>Вы ещё не вступили ни в одну группу</Text>
              <Text style={styles.emptyText}>Перейдите в ленту и найдите выгодный товар</Text>
              <TouchableOpacity
                style={styles.ctaBtn}
                onPress={() => router.push('/(tabs)/feed')}
              >
                <Text style={styles.ctaBtnText}>Перейти в ленту</Text>
              </TouchableOpacity>
            </View>
          ) : (
            myGroups.map((g) => <GroupCard key={g.id} groupId={g.id} />)
          )}

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Активные группы</Text>
          {activeGroups.map((g) => <GroupCard key={g.id} groupId={g.id} />)}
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
    paddingBottom: 40,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
    paddingHorizontal: spacing.lg,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingTop: Platform.OS === 'web' ? 24 : 60,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 12,
    ...shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  joinedBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  joinedText: { fontSize: 11, color: colors.accent, fontWeight: '700' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: { fontSize: 15, fontWeight: '700', color: colors.accent },
  timer: { fontSize: 12, color: colors.textSecondary },
  empty: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
    ...shadow.card,
  },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  emptyText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  ctaBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  ctaBtnText: { color: '#fff', fontWeight: '700' },
});
