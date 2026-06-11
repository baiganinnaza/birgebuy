import { Product, GroupTier } from '../data/products';

export interface PriceResult {
  individualPrice: number;
  currentGroupPrice: number;
  nextTier: GroupTier | null;
  savingsKZT: number;
  savingsPercent: number;
  currentTier: GroupTier | null;
}

export interface PriceLadderStep {
  label: string;
  price: number;
  minParticipants: number;
  discountPercent: number;
  isActive: boolean;
}

export function formatKZT(amount: number): string {
  //   = narrow no-break space (thousands separator)
  //   before the symbol so "12 990 ₸" never wraps across lines
  return (
    amount
      .toFixed(0)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'
  );
}

export function getCurrentPrice(product: Product, participants: number): PriceResult {
  const sorted = [...product.groupDiscount].sort(
    (a, b) => b.minParticipants - a.minParticipants
  );

  let currentTier: GroupTier | null = null;
  for (const tier of sorted) {
    if (participants >= tier.minParticipants) {
      currentTier = tier;
      break;
    }
  }

  const discountPercent = currentTier ? currentTier.discountPercent : 0;
  const currentGroupPrice =
    Math.round((product.priceKZT * (1 - discountPercent / 100)) / 10) * 10;

  const ascSorted = [...product.groupDiscount].sort(
    (a, b) => a.minParticipants - b.minParticipants
  );
  let nextTier: GroupTier | null = null;
  for (const tier of ascSorted) {
    if (participants < tier.minParticipants) {
      nextTier = tier;
      break;
    }
  }

  const savingsKZT = product.priceKZT - currentGroupPrice;
  const savingsPercent = discountPercent;

  return {
    individualPrice: product.priceKZT,
    currentGroupPrice,
    nextTier,
    savingsKZT,
    savingsPercent,
    currentTier,
  };
}

export function getPriceLadder(product: Product): PriceLadderStep[] {
  const steps: PriceLadderStep[] = [
    {
      label: '1 шт',
      price: product.priceKZT,
      minParticipants: 1,
      discountPercent: 0,
      isActive: false,
    },
  ];

  const sorted = [...product.groupDiscount].sort(
    (a, b) => a.minParticipants - b.minParticipants
  );

  for (const tier of sorted) {
    const price =
      Math.round((product.priceKZT * (1 - tier.discountPercent / 100)) / 10) * 10;
    steps.push({
      label: `${tier.minParticipants}+ чел.`,
      price,
      minParticipants: tier.minParticipants,
      discountPercent: tier.discountPercent,
      isActive: false,
    });
  }

  return steps;
}
