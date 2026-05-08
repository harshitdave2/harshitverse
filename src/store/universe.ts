import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export type ActiveSection = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface UniverseState {
  loadingProgress: number;
  isLoaded: boolean;
  activeSection: ActiveSection;
  scrollProgress: number; // 0–1 global
  terminalOpen: boolean;
  assistantOpen: boolean;

  setLoadingProgress: (p: number) => void;
  setLoaded: () => void;
  setActiveSection: (s: ActiveSection) => void;
  setScrollProgress: (p: number) => void;
  toggleTerminal: () => void;
  toggleAssistant: () => void;
}

export const useUniverse = create<UniverseState>()(
  subscribeWithSelector((set) => ({
    loadingProgress: 0,
    isLoaded: false,
    activeSection: 0,
    scrollProgress: 0,
    terminalOpen: false,
    assistantOpen: false,

    setLoadingProgress: (loadingProgress) => set({ loadingProgress }),
    setLoaded: () => set({ isLoaded: true }),
    setActiveSection: (activeSection) => set({ activeSection }),
    setScrollProgress: (scrollProgress) => set({ scrollProgress }),
    toggleTerminal: () => set((s) => ({ terminalOpen: !s.terminalOpen })),
    toggleAssistant: () => set((s) => ({ assistantOpen: !s.assistantOpen })),
  }))
);
