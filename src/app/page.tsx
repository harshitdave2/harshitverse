'use client';

import dynamic from 'next/dynamic';
import { useUniverse } from '@/store/universe';
import CustomCursor from '@/components/ui/Cursor';
import LoadingSequence from '@/components/loading/LoadingSequence';
import HUD from '@/components/ui/HUD';
import Terminal from '@/components/terminal/Terminal';
import AIAssistant from '@/components/ai/AIAssistant';
import NavPanel from '@/components/ui/NavPanel';
import ProjectPanel from '@/components/ui/ProjectPanel';

// Dynamic import for R3F (no SSR)
const GalaxyScene = dynamic(() => import('@/scenes/GalaxyScene'), {
  ssr: false,
  loading: () => null,
});

export default function Home() {
  const phase = useUniverse((s) => s.phase);

  return (
    <main className="fixed inset-0 overflow-hidden" style={{ background: '#000008' }}>
      {/* Custom cursor */}
      <CustomCursor />

      {/* Loading sequence */}
      {phase === 'loading' && <LoadingSequence />}

      {/* 3D Galaxy (always mounted once loading done) */}
      {phase !== 'loading' && <GalaxyScene />}

      {/* HUD overlay (always on top after loading) */}
      <HUD />

      {/* Side navigation panel (planet content) */}
      <NavPanel />

      {/* Project detail modal */}
      <ProjectPanel />

      {/* Terminal */}
      <Terminal />

      {/* AI Assistant */}
      <AIAssistant />
    </main>
  );
}
