import { secureDelete, secureGetObject, secureSetObject } from '@/lib/secureStorage';
import { create } from 'zustand';

const SECURE_KEYS = {
  USE_GEOLOCATION: 'profile.useGeolocation',
} as const;

export type ProfileUser = {
  uid: string;
  displayName: string;
  email: string | null;
  location: string | null;
  locationSecond: string | null;
  locationThird: string | null;
  role: string;
};

export type AuthUser = ProfileUser | null;

export type ProfileState = {
  user: AuthUser;
  useGeolocation: boolean;
};

type ProfileActions = {
  setUser: (user: AuthUser) => void;
  updateUser: (patch: Partial<ProfileUser>) => void;
  setUseGeolocation: (use: boolean) => void;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
  reset: () => void;
};

const initialState: ProfileState = {
  user: null,
  useGeolocation: false,
};

export const useProfileStore = create<ProfileState & ProfileActions>((set, get) => ({
  ...initialState,

  setUser: (user) => set({ user }),

  updateUser: (patch) => {
    const { user } = get();
    if (!user) return;
    set({ user: { ...user, ...patch } });
  },

  setUseGeolocation: (useGeolocation) => set({ useGeolocation }),

  hydrate: async () => {
    try {
      const useGeolocation = await secureGetObject<boolean>(SECURE_KEYS.USE_GEOLOCATION);
      set({ useGeolocation: useGeolocation ?? initialState.useGeolocation });
    } catch {
      // ignore
    }
  },

  persist: async () => {
    const state = get();
    try {
      await secureSetObject(SECURE_KEYS.USE_GEOLOCATION, state.useGeolocation);
    } catch {
      // ignore
    }
  },

  reset: () => {
    set(initialState);
    void (async () => {
      await secureDelete(SECURE_KEYS.USE_GEOLOCATION);
    })();
  },
}));
