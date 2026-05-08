import { create } from 'zustand';

export type Phase = 'loading' | 'galaxy' | 'planet' | 'project';
export type PlanetId = 'skill' | 'project' | 'research' | 'terminal' | 'contact' | null;

interface UniverseState {
  phase: Phase;
  activePlanet: PlanetId;
  activeProjectId: string | null;
  terminalOpen: boolean;
  assistantOpen: boolean;
  loadingProgress: number;
  cameraTarget: [number, number, number];
  isTransitioning: boolean;
  
  setPhase: (phase: Phase) => void;
  setActivePlanet: (planet: PlanetId) => void;
  setActiveProject: (id: string | null) => void;
  toggleTerminal: () => void;
  toggleAssistant: () => void;
  setLoadingProgress: (progress: number) => void;
  setCameraTarget: (target: [number, number, number]) => void;
  setTransitioning: (val: boolean) => void;
}

export const useUniverse = create<UniverseState>((set) => ({
  phase: 'loading',
  activePlanet: null,
  activeProjectId: null,
  terminalOpen: false,
  assistantOpen: false,
  loadingProgress: 0,
  cameraTarget: [0, 0, 0],
  isTransitioning: false,

  setPhase: (phase) => set({ phase }),
  setActivePlanet: (activePlanet) => set({ activePlanet }),
  setActiveProject: (activeProjectId) => set({ activeProjectId }),
  toggleTerminal: () => set((s) => ({ terminalOpen: !s.terminalOpen })),
  toggleAssistant: () => set((s) => ({ assistantOpen: !s.assistantOpen })),
  setLoadingProgress: (loadingProgress) => set({ loadingProgress }),
  setCameraTarget: (cameraTarget) => set({ cameraTarget }),
  setTransitioning: (isTransitioning) => set({ isTransitioning }),
}));
