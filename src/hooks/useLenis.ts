'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useUniverse, type ActiveSection } from '@/store/universe';
import { SECTIONS } from '@/data/sections';

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);
  const { setScrollProgress, setActiveSection } = useUniverse.getState();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // ── Lenis smooth scroll ──────────────────────────────────────────────
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;

    // Connect Lenis RAF to GSAP ticker
    const rafCallback = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    // Sync ScrollTrigger with Lenis
    lenis.on('scroll', ScrollTrigger.update);

    // Track global scroll progress (0-1) for ambient effects
    lenis.on('scroll', ({ progress }: { progress: number }) => {
      setScrollProgress(progress);
    });

    // ── IntersectionObserver — reliable active section detection ─────────
    // This replaces the broken Math.floor(progress * 8) approach.
    // Each section fires when it becomes >= 45% visible in the viewport.
    const sectionEls = SECTIONS.map((s) =>
      document.getElementById(s.id)
    ).filter((el): el is HTMLElement => el !== null);

    // Track which sections are currently intersecting and pick the topmost
    const intersecting = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            intersecting.add(entry.target.id);
          } else {
            intersecting.delete(entry.target.id);
          }
        });

        // Pick the first section (in DOM order) that is currently intersecting
        for (let i = 0; i < SECTIONS.length; i++) {
          if (intersecting.has(SECTIONS[i].id)) {
            setActiveSection(i as ActiveSection);
            break;
          }
        }
      },
      {
        // Fire when 45% of a section is visible — avoids false triggers
        threshold: 0.45,
        rootMargin: '0px 0px 0px 0px',
      }
    );

    // Small delay so DOM sections are mounted before we observe
    const timer = setTimeout(() => {
      sectionEls.forEach((el) => observer.observe(el));
    }, 300);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      gsap.ticker.remove(rafCallback);
      lenis.destroy();
    };
  }, [setScrollProgress, setActiveSection]);

  return lenisRef;
}
