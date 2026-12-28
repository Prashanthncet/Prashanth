import { create } from 'zustand';

export type Tier = 'high' | 'medium' | 'low';

type WorldState = {
  scrollProgress: number;
  activeSection: string;
  tier: Tier;
  ready: boolean;
  webglSupported: boolean;
  setScrollProgress: (p: number) => void;
  setActiveSection: (id: string) => void;
  setTier: (t: Tier) => void;
  setReady: () => void;
  setWebglSupported: (supported: boolean) => void;
};

export const useWorld = create<WorldState>((set) => ({
  scrollProgress: 0,
  activeSection: 'home',
  tier: 'high',
  ready: false,
  webglSupported: true,
  setScrollProgress: (scrollProgress) => set({ scrollProgress }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setTier: (tier) => set({ tier }),
  setReady: () => set({ ready: true }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
}));
