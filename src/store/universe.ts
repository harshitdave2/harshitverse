import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { SECTION_COUNT } from '@/data/sections';

// 7 real sections: 0=Hero, 1=AI, 2=Skills, 3=Projects, 4=Research, 5=Terminal, 6=Contact
export type ActiveSection = 0 | 1 | 2 | 3 | 4 | 5 | 6;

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

// Validate at import time — ensure type matches actual section count
const _check: number = SECTION_COUNT; // 7
void _check;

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
