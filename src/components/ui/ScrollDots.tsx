'use client';

import { useState } from 'react';
import { useUniverse } from '@/store/universe';
import { SECTIONS, scrollToSectionIndex } from '@/data/sections';

export default function ScrollDots() {
  const activeSection = useUniverse((s) => s.activeSection);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div
      style={{
        position: 'fixed',
        right: '2rem',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.9rem',
        alignItems: 'center',
      }}
    >
      {SECTIONS.map((section, i) => {
        const isActive = activeSection === i;
        const isHovered = hoveredIdx === i;

        return (
          <button
            key={section.id}
            onClick={() => scrollToSectionIndex(i)}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
            title={section.label}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              width: '20px',
              height: '20px',
            }}
          >
            {/* Dot */}
            <div
              style={{
                width: isActive ? '7px' : isHovered ? '5px' : '4px',
                height: isActive ? '7px' : isHovered ? '5px' : '4px',
                borderRadius: '50%',
                background: isActive
                  ? 'var(--plasma-cyan)'
                  : isHovered
                  ? 'rgba(236,240,250,0.55)'
                  : 'rgba(236,240,250,0.2)',
                boxShadow: isActive ? '0 0 6px rgba(0,200,255,0.7)' : 'none',
                transition: 'all 0.3s cubic-bezier(0.25,0.46,0.45,0.94)',
              }}
            />

            {/* Tooltip label on hover */}
            {isHovered && (
              <div
                style={{
                  position: 'absolute',
                  right: 'calc(100% + 12px)',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  whiteSpace: 'nowrap',
                  fontFamily: "'Space Mono',monospace",
                  fontSize: '0.6rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'rgba(236,240,250,0.6)',
                  pointerEvents: 'none',
                }}
              >
                {section.label}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
