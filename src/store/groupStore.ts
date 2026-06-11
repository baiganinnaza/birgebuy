import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_GROUPS, GroupBuy } from '../data/groups';
import { PRODUCTS } from '../data/products';
import { getCurrentPrice } from '../logic/pricing';

interface GroupStore {
  groups: GroupBuy[];
  joinGroup: (groupId: string) => { collected: boolean; savingsKZT: number };
  simulateParticipant: (groupId: string) => void;
  resetDemo: () => void;
  getTotalSavings: () => number;
}

export const useGroupStore = create<GroupStore>()(
  persist(
    (set, get) => ({
      groups: INITIAL_GROUPS,

      joinGroup: (groupId: string) => {
        const { groups } = get();
        const group = groups.find((g) => g.id === groupId);
        if (!group || group.joinedByUser) return { collected: false, savingsKZT: 0 };

        const product = PRODUCTS.find((p) => p.id === group.productId);
        if (!product) return { collected: false, savingsKZT: 0 };

        const newParticipants = group.currentParticipants + 1;
        const collected = newParticipants >= group.minParticipants;
        const priceResult = getCurrentPrice(product, newParticipants);

        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  currentParticipants: newParticipants,
                  joinedByUser: true,
                }
              : g
          ),
        }));

        return { collected, savingsKZT: priceResult.savingsKZT };
      },

      simulateParticipant: (groupId: string) => {
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? { ...g, currentParticipants: g.currentParticipants + 1 }
              : g
          ),
        }));
      },

      resetDemo: () =>
        set(() => ({
          groups: INITIAL_GROUPS,
        })),

      getTotalSavings: () => {
        const { groups } = get();
        let total = 0;
        for (const group of groups) {
          if (!group.joinedByUser) continue;
          const product = PRODUCTS.find((p) => p.id === group.productId);
          if (!product) continue;
          const result = getCurrentPrice(product, group.currentParticipants);
          total += result.savingsKZT;
        }
        return total;
      },
    }),
    {
      name: 'birgebuy-groups',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
