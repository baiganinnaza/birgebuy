import { Product } from '../data/products';
import { GroupBuy } from '../data/groups';
import { UserProfile } from '../store/userStore';
import { getCurrentPrice } from './pricing';

export interface ScoredProduct {
  product: Product;
  score: number;
  reasonLabel: string;
  group: GroupBuy | null;
}

export function scoreProduct(
  product: Product,
  profile: UserProfile,
  allGroups: GroupBuy[]
): ScoredProduct {
  let score = 0;
  const reasons: string[] = [];

  const group = allGroups.find((g) => g.productId === product.id) ?? null;
  const priceResult = getCurrentPrice(product, group?.currentParticipants ?? 0);

  // interest match
  if (profile.interests.includes(product.category)) {
    score += 3.0;
    const catLabel = product.category;
    reasons.push(`интерес «${catLabel}»`);
  }

  // budget fit
  if (profile.budgetKZT > 0) {
    if (priceResult.currentGroupPrice <= profile.budgetKZT) {
      score += 2.0;
      reasons.push('укладывается в бюджет');
    } else if (priceResult.currentGroupPrice <= profile.budgetKZT * 1.5) {
      score += 1.0;
    }
  } else {
    score += 1.5;
  }

  // group momentum
  if (group) {
    const momentum = group.currentParticipants / group.minParticipants;
    score += 1.5 * Math.min(momentum, 1);
    if (momentum >= 0.7) reasons.push('группа почти собрана');
  }

  // popularity
  const maxOrders = 234000;
  score += 1.0 * (product.ordersCount / maxOrders);

  // city bonus
  if (group?.participantsCity && profile.city && group.participantsCity === profile.city) {
    score += 0.5;
    reasons.push(`группа в ${profile.city}`);
  }

  // demographic boost
  if (product.category === 'beauty' && profile.gender === 'female') score += 0.5;
  if (product.category === 'auto' && profile.gender === 'male') score += 0.5;
  if (product.category === 'kids' && profile.age >= 25 && profile.age <= 45) score += 0.5;

  const reasonLabel = reasons.length > 0 ? reasons.slice(0, 2).join(' · ') : '';

  return { product, score, reasonLabel, group };
}

export interface FeedSections {
  forYou: ScoredProduct[];
  hotNearby: ScoredProduct[];
  almostReady: ScoredProduct[];
}

export function buildFeedSections(
  products: Product[],
  profile: UserProfile,
  allGroups: GroupBuy[],
  noise = 0
): FeedSections {
  const scored = products.map((p) => {
    const s = scoreProduct(p, profile, allGroups);
    return { ...s, score: s.score + Math.random() * noise };
  });

  const sorted = [...scored].sort((a, b) => b.score - a.score);

  const forYou = sorted.slice(0, 12);

  const hotNearby = scored
    .filter(
      (s) =>
        s.group?.participantsCity &&
        profile.city &&
        s.group.participantsCity === profile.city
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const almostReady = scored
    .filter(
      (s) =>
        s.group &&
        s.group.currentParticipants / s.group.minParticipants >= 0.7 &&
        !s.group.joinedByUser
    )
    .sort(
      (a, b) =>
        b.group!.currentParticipants / b.group!.minParticipants -
        a.group!.currentParticipants / a.group!.minParticipants
    )
    .slice(0, 6);

  return { forYou, hotNearby, almostReady };
}
