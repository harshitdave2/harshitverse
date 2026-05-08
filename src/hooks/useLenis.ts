'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useUniverse } from '@/store/universe';

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);
  const { setScrollProgress, setActiveSection } = useUniverse.getState();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.4,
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

    // Update store on scroll
    lenis.on('scroll', ({ progress }: { progress: number }) => {
      setScrollProgress(progress);

      // Derive active section (8 sections)
      const section = Math.min(7, Math.floor(progress * 8)) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
      setActiveSection(section);
    });

    return () => {
      gsap.ticker.remove(rafCallback);
      lenis.destroy();
    };
  }, [setScrollProgress, setActiveSection]);

  return lenisRef;
}
