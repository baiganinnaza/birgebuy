import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CategoryId } from '../data/categories';

export interface UserProfile {
  userId: string;
  name: string;
  phone: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  city: string;
  interests: CategoryId[];
  budgetKZT: number;
  simVerified: boolean;
  simId: string;
  onboardingComplete: boolean;
}

interface UserStore {
  profile: UserProfile;
  setProfile: (partial: Partial<UserProfile>) => void;
  completeOnboarding: () => void;
  resetDemo: () => void;
}

const DEFAULT_PROFILE: UserProfile = {
  userId: '',
  name: '',
  phone: '',
  age: 0,
  gender: 'other',
  city: '',
  interests: [],
  budgetKZT: 0,
  simVerified: false,
  simId: '',
  onboardingComplete: false,
};

function generateSimId(): string {
  const hex = () =>
    Math.floor(Math.random() * 0xffff)
      .toString(16)
      .toUpperCase()
      .padStart(4, '0');
  return `KZ-ESIM-${hex()}-${hex()}`;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,

      setProfile: (partial) =>
        set((state) => ({
          profile: { ...state.profile, ...partial },
        })),

      completeOnboarding: () =>
        set((state) => ({
          profile: {
            ...state.profile,
            onboardingComplete: true,
            simVerified: true,
            simId: state.profile.simId || generateSimId(),
          },
        })),

      resetDemo: () =>
        set(() => ({
          profile: DEFAULT_PROFILE,
        })),
    }),
    {
      name: 'birgebuy-user',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
