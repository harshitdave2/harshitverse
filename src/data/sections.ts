/**
 * HARSHITVERSE — Section Registry
 * Single source of truth for all section metadata.
 * Navigation, camera, and scroll detection all read from here.
 */

export interface SectionDef {
  /** DOM element id — must match the actual <section id="..."> */
  id: string;
  /** Human-readable label shown in scroll dots */
  label: string;
  /** Label shown in navbar; null = hidden from navbar */
  navLabel: string | null;
  /** Index into CAMERA_KEYFRAMES in CameraRig.tsx */
  cameraIdx: number;
  /** Section mood color used for fog/ambient transitions */
  moodColor: string;
  /** Fog intensity 0-1 */
  fogDensity: number;
}

export const SECTIONS: SectionDef[] = [
  {
    id: 'section-hero',
    label: 'Hero',
    navLabel: null,
    cameraIdx: 0,
    moodColor: '#00C8FF',
    fogDensity: 0.15,
  },
  {
    id: 'section-ai',
    label: 'AI Core',
    navLabel: null,
    cameraIdx: 1,
    moodColor: '#00C8FF',
    fogDensity: 0.2,
  },
  {
    id: 'section-skills',
    label: 'Skills',
    navLabel: 'Skills',
    cameraIdx: 2,
    moodColor: '#4488FF',
    fogDensity: 0.18,
  },
  {
    id: 'section-projects',
    label: 'Projects',
    navLabel: 'Projects',
    cameraIdx: 3,
    moodColor: '#7B2FBE',
    fogDensity: 0.22,
  },
  {
    id: 'section-research',
    label: 'Research',
    navLabel: 'Research',
    cameraIdx: 4,
    moodColor: '#E8951A',
    fogDensity: 0.2,
  },
  {
    id: 'section-terminal',
    label: 'Terminal',
    navLabel: null,
    cameraIdx: 5,
    moodColor: '#00FF88',
    fogDensity: 0.28,
  },
  {
    id: 'section-contact',
    label: 'Contact',
    navLabel: 'Contact',
    cameraIdx: 6,
    moodColor: '#00C8FF',
    fogDensity: 0.15,
  },
];

export const SECTION_COUNT = SECTIONS.length; // 7

/** Scroll to a section by index using native scrollIntoView (Lenis intercepts this) */
export function scrollToSectionIndex(idx: number): void {
  const def = SECTIONS[idx];
  if (!def) return;
  const el = document.getElementById(def.id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/** Scroll to a section by DOM id */
export function scrollToSectionId(id: string): void {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
