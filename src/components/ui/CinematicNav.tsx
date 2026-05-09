'use client';

import { useEffect, useRef, useState } from 'react';
import { useUniverse } from '@/store/universe';
import { SECTIONS, scrollToSectionIndex, scrollToSectionId } from '@/data/sections';

const NAV_ITEMS = SECTIONS.filter((s) => s.navLabel !== null);

export default function CinematicNav() {
  const navRef = useRef<HTMLElement>(null);
  const activeSection = useUniverse((s) => s.activeSection);
  const toggleAssistant = useUniverse((s) => s.toggleAssistant);
  const [visible, setVisible] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.25);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    scrollToSectionId(sectionId);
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
        padding: '1.1rem 8vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: visible ? 'rgba(5,5,16,0.82)' : 'transparent',
        backdropFilter: visible ? 'blur(20px) saturate(1.5)' : 'none',
        WebkitBackdropFilter: visible ? 'blur(20px) saturate(1.5)' : 'none',
        borderBottom: visible ? '1px solid rgba(0,200,255,0.06)' : '1px solid transparent',
        transition: 'all 0.5s cubic-bezier(0.25,0.46,0.45,0.94)',
        transform: visible ? 'translateY(0)' : 'translateY(-12px)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* Logo */}
      <button
        onClick={() => scrollToSectionIndex(0)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: "'Space Grotesk',sans-serif",
          fontSize: '1rem',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: 'var(--stellar-white)',
        }}
      >
        HARSHIT<span style={{ color: 'var(--plasma-cyan)' }}>VERSE</span>
      </button>

      {/* Section links — desktop */}
      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        {NAV_ITEMS.map((s) => {
          const isActive = activeSection === SECTIONS.indexOf(s);
          return (
            <NavLink
              key={s.id}
              label={s.navLabel!}
              isActive={isActive}
              onClick={() => handleNavClick(s.id)}
            />
          );
        })}

        {/* Divider */}
        <div style={{
          width: '1px', height: '16px',
          background: 'rgba(236,240,250,0.1)',
          margin: '0 0.75rem',
        }} />

        {/* AI assistant toggle */}
        <button
          onClick={toggleAssistant}
          style={{
            background: 'rgba(0,200,255,0.06)',
            border: '1px solid rgba(0,200,255,0.2)',
            borderRadius: '2px',
            cursor: 'pointer',
            padding: '7px 16px',
            fontFamily: "'Space Grotesk',sans-serif",
            fontSize: '0.68rem',
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--plasma-cyan)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,200,255,0.12)';
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(0,200,255,0.45)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,200,255,0.06)';
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(0,200,255,0.2)';
          }}
        >
          AI Chat
        </button>
      </div>
    </nav>
  );
}

// ── Refined nav link component ─────────────────────────────────────────────────
function NavLink({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const lit = isActive || hovered;

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '8px 14px',
        fontFamily: "'Space Grotesk',sans-serif",
        fontSize: '0.72rem',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: isActive
          ? 'var(--plasma-cyan)'
          : hovered
          ? 'rgba(236,240,250,0.85)'
          : 'rgba(236,240,250,0.45)',
        transition: 'color 0.25s ease',
      }}
    >
      {label}
      {/* Refined underline glow — not a dot/circle */}
      <span
        style={{
          position: 'absolute',
          bottom: 2,
          left: '50%',
          transform: `translateX(-50%) scaleX(${lit ? 1 : 0})`,
          transformOrigin: 'center',
          width: '60%',
          height: '1px',
          background: isActive
            ? 'var(--plasma-cyan)'
            : 'rgba(236,240,250,0.4)',
          boxShadow: isActive ? '0 0 6px rgba(0,200,255,0.6)' : 'none',
          transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          display: 'block',
        }}
      />
    </button>
  );
}
