'use client';

import { useEffect, useRef, useState } from 'react';
import { useUniverse } from '@/store/universe';

const SECTIONS = ['Hero', 'AI Core', 'Skills', 'Projects', 'Research', 'Terminal', 'AI Chat', 'Contact'];

export default function CinematicNav() {
  const navRef = useRef<HTMLElement>(null);
  const activeSection = useUniverse((s) => s.activeSection);
  const toggleAssistant = useUniverse((s) => s.toggleAssistant);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.3);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (i: number) => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const target = (i / 8) * totalHeight;
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  return (
    <nav
      ref={navRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '1.25rem 8vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: visible ? 'rgba(5,5,16,0.85)' : 'transparent',
        backdropFilter: visible ? 'blur(24px)' : 'none',
        borderBottom: visible ? '1px solid rgba(0,200,255,0.08)' : '1px solid transparent',
        transition: 'all 0.5s cubic-bezier(0.25,0.46,0.45,0.94)',
        transform: visible ? 'translateY(0)' : 'translateY(-8px)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* Logo */}
      <button
        onClick={() => scrollToSection(0)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: "'Space Grotesk',sans-serif",
          fontSize: '1.05rem',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: 'var(--stellar-white)',
        }}
      >
        HARSHIT<span style={{ color: 'var(--plasma-cyan)' }}>VERSE</span>
      </button>

      {/* Section links — desktop */}
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        {['Skills', 'Projects', 'Research', 'Contact'].map((label) => {
          const idx = SECTIONS.indexOf(label);
          return (
            <button
              key={label}
              onClick={() => scrollToSection(idx)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: "'Space Grotesk',sans-serif",
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: activeSection === idx ? 'var(--plasma-cyan)' : 'var(--text-secondary)',
                transition: 'color 0.3s',
              }}
            >
              {label}
            </button>
          );
        })}

        {/* AI assistant toggle */}
        <button
          onClick={toggleAssistant}
          className="btn-cinematic"
          style={{ padding: '8px 18px', fontSize: '0.7rem' }}
        >
          AI Chat
        </button>
      </div>
    </nav>
  );
}
