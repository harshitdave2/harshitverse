'use client';

import dynamic from 'next/dynamic';
import { useUniverse } from '@/store/universe';
import { useLenis } from '@/hooks/useLenis';
import Cursor from '@/components/ui/Cursor';
import CinematicNav from '@/components/ui/CinematicNav';
import ScrollDots from '@/components/ui/ScrollDots';
import LoadingSequence from '@/components/loading/LoadingSequence';
import HeroSection from '@/sections/HeroSection';
import AISection from '@/sections/AISection';
import SkillsSection from '@/sections/SkillsSection';
import ProjectsSection from '@/sections/ProjectsSection';
import ResearchSection from '@/sections/ResearchSection';
import TerminalSection from '@/sections/TerminalSection';
import ContactSection from '@/sections/ContactSection';
import AIAssistant from '@/components/ai/AIAssistant';

// Single master canvas — no SSR
const MasterCanvas = dynamic(() => import('@/canvas/MasterCanvas'), { ssr: false });

export default function Home() {
  const isLoaded = useUniverse((s) => s.isLoaded);

  // Initialize Lenis smooth scroll + GSAP ScrollTrigger
  useLenis();

  return (
    <>
      {/* Custom cursor (DOM only) */}
      <Cursor />

      {/* Cinematic loading screen */}
      {!isLoaded && <LoadingSequence />}

      {/* ── THE UNIVERSE ─────────────────────────────────────────────── */}

      {/* Fixed 3D canvas — sits behind all HTML content */}
      <MasterCanvas />

      {/* Fixed navigation (appears after first scroll) */}
      <CinematicNav />

      {/* Section progress dots */}
      <ScrollDots />

      {/* Floating AI assistant */}
      <AIAssistant />

      {/* ── SCROLL JOURNEY ───────────────────────────────────────────── */}
      {/* This is the tall scroll container. Sections scroll over the fixed canvas. */}
      <div
        id="scroll-container"
        style={{
          position: 'relative',
          zIndex: 10,
          // Each section is ~100vh; 8 sections
          minHeight: '800vh',
        }}
      >
        {/* Section 0 — Hero */}
        <HeroSection />

        {/* Section 1 — AI Core */}
        <AISection />

        {/* Section 2 — Skills Constellation */}
        <SkillsSection />

        {/* Section 3 — Projects Universe */}
        <ProjectsSection />

        {/* Section 4 — Research Station */}
        <ResearchSection />

        {/* Section 5 — Terminal */}
        <TerminalSection />

        {/* Section 6 — Contact Portal */}
        <ContactSection />

        {/* Footer */}
        <footer style={{
          position: 'relative',
          zIndex: 10,
          padding: '4rem 8vw 3rem',
          borderTop: '1px solid rgba(0,200,255,0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div className="font-display" style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--stellar-white)' }}>
            HARSHIT<span style={{ color: 'var(--plasma-cyan)' }}>VERSE</span>
          </div>
          <div className="text-label">© 2025 HARSHIT DAVE — ALL SYSTEMS OPERATIONAL</div>
        </footer>
      </div>
    </>
  );
}
