import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGroupStore } from '../../src/store/groupStore';
import { PRODUCTS } from '../../src/data/products';
import { getCurrentPrice, formatKZT } from '../../src/logic/pricing';
import { colors, radii, shadow, spacing, WEB_MAX_WIDTH } from '../../src/theme';
import { Emoji } from '../../src/components/Emoji';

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

  const isComplete = group.currentParticipants >= group.minParticipants;
  const remaining = group.minParticipants - group.currentParticipants;
  const ratio = Math.min(group.currentParticipants / group.minParticipants, 1);

  return (
    <TouchableOpacity
      style={styles.gcard}
      onPress={() => router.push(`/group/${group.id}`)}
      activeOpacity={0.85}
    >
      <Text style={styles.gcardTitle} numberOfLines={2}>{product.title}</Text>
      <View style={styles.gcardMeta}>
        <Text style={styles.gcardMembers}>{group.currentParticipants} / {group.minParticipants} участников</Text>
        {isComplete ? (
          <Text style={styles.gcardSlotsDone}>Собрано!</Text>
        ) : (
          <Text style={styles.gcardSlots}>ещё {remaining}</Text>
        )}
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            isComplete && styles.progressFillComplete,
            { width: `${ratio * 100}%` as any },
          ]}
        />
      </View>
      <View style={styles.gcardBottom}>
        <Text style={styles.gcardPrice}>{formatKZT(pr.currentGroupPrice)}</Text>
        {!isComplete && (
          <View style={styles.gcardTimerRow}>
            <Emoji name="clock" size={13} />
            <Text style={styles.gcardTimer}>{countdown}</Text>
          </View>
        )}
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
      <View style={styles.topbar}>
        <Text style={styles.topbarTitle}>Групповые покупки</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>МОИ ГРУППЫ</Text>
            {myGroups.length === 0 ? (
              <View style={styles.emptyCard}>
                <Emoji name="bags" size={40} style={styles.emptyEmoji} />
                <Text style={styles.emptyTitle}>Вы ещё не вступили ни в одну группу</Text>
                <Text style={styles.emptySub}>Перейдите в ленту и найдите выгодный товар</Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => router.push('/(tabs)/feed')}
                >
                  <Text style={styles.emptyBtnText}>Перейти в ленту</Text>
                </TouchableOpacity>
              </View>
            ) : (
              myGroups.map((g) => <GroupCard key={g.id} groupId={g.id} />)
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>АКТИВНЫЕ ГРУППЫ</Text>
            {activeGroups.map((g) => <GroupCard key={g.id} groupId={g.id} />)}
          </View>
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
  topbar: {
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: Platform.OS === 'web' ? 8 : 52,
    paddingBottom: 14,
    paddingHorizontal: spacing.lg,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
    width: '100%',
  },
  topbarTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
  },
  scroll: {
    flexGrow: 1,
    alignItems: Platform.OS === 'web' ? 'center' : undefined,
    paddingBottom: 40,
  },
  container: {
    width: '100%',
    maxWidth: WEB_MAX_WIDTH,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.textMuted,
    marginBottom: 10,
  },
  gcard: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
    ...shadow.card,
  },
  gcardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
    lineHeight: 20,
  },
  gcardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  gcardMembers: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  gcardSlots: { fontSize: 12, fontWeight: '800', color: colors.primary },
  gcardSlotsDone: { fontSize: 12, fontWeight: '800', color: colors.accent },
  progressTrack: {
    height: 6,
    borderRadius: radii.xs,
    backgroundColor: colors.border,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.xs,
  },
  progressFillComplete: {
    backgroundColor: colors.accent,
  },
  gcardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gcardPrice: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  gcardTimerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  gcardTimer: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },

  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 24,
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyEmoji: { fontSize: 36, marginBottom: 10 },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', marginBottom: 4 },
  emptySub: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginBottom: 14 },
  emptyBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
