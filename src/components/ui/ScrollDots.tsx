'use client';

import { useUniverse } from '@/store/universe';

const LABELS = ['Hero', 'AI Core', 'Skills', 'Projects', 'Research', 'Terminal', 'AI Chat', 'Contact'];

export default function ScrollDots() {
  const activeSection = useUniverse((s) => s.activeSection);

  const scrollToSection = (i: number) => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: (i / 8) * totalHeight, behavior: 'smooth' });
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: '2.5rem',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        alignItems: 'center',
      }}
    >
      {LABELS.map((label, i) => {
        const isActive = activeSection === i;
        return (
          <button
            key={i}
            onClick={() => scrollToSection(i)}
            title={label}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              width: '24px',
              height: '24px',
            }}
          >
            {/* Outer ring (active) */}
            {isActive && (
              <div style={{
                position: 'absolute',
                width: '16px', height: '16px',
                border: '1px solid var(--plasma-cyan)',
                borderRadius: '50%',
                opacity: 0.5,
                animation: 'pulse-ring 2s ease-in-out infinite',
              }} />
            )}
            {/* Dot */}
            <div style={{
              width: isActive ? '8px' : '5px',
              height: isActive ? '8px' : '5px',
              borderRadius: '50%',
              background: isActive ? 'var(--plasma-cyan)' : 'rgba(236,240,250,0.25)',
              boxShadow: isActive ? '0 0 8px var(--plasma-cyan)' : 'none',
              transition: 'all 0.4s cubic-bezier(0.25,0.46,0.45,0.94)',
            }} />
          </button>
        );
      })}
    </div>
  );
}
