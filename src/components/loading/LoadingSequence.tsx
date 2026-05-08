'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useUniverse } from '@/store/universe';

const BOOT_LINES = [
  'HARSHIT AI SYSTEM — BOOT SEQUENCE',
  'Initializing neural cores...',
  'Loading knowledge base...',
  'Calibrating holographic renderer...',
  'Establishing universe connection...',
  'SYSTEM READY.',
];

export default function LoadingSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef  = useRef<HTMLDivElement>(null);
  const { setLoaded, setLoadingProgress } = useUniverse.getState();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: setLoaded,
          });
        },
      });

      // Boot lines appear
      const lines = containerRef.current?.querySelectorAll('.boot-line');
      lines?.forEach((line, i) => {
        tl.fromTo(line,
          { opacity: 0, x: -12 },
          { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' },
          i * 0.28
        );
      });

      // Progress bar
      tl.to({}, {
        duration: 2.0,
        onUpdate: function() {
          const p = Math.round(this.progress() * 100);
          setLoadingProgress(p);
          if (progressRef.current) {
            progressRef.current.style.width = `${p}%`;
          }
        },
      }, 0);
    }, containerRef);
    return () => ctx.revert();
  }, [setLoaded, setLoadingProgress]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'var(--film-black)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '0 8vw',
      }}
    >
      {/* Logo mark */}
      <div style={{
        fontFamily: "'Space Grotesk',sans-serif",
        fontSize: 'clamp(2rem,6vw,4.5rem)',
        fontWeight: 800,
        letterSpacing: '-0.03em',
        marginBottom: '3rem',
        color: 'var(--stellar-white)',
      }}>
        HARSHIT<span style={{ color: 'var(--plasma-cyan)' }}>VERSE</span>
      </div>

      {/* Boot lines */}
      <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.78rem', lineHeight: 2.0, marginBottom: '2.5rem' }}>
        {BOOT_LINES.map((line, i) => (
          <div
            key={i}
            className="boot-line"
            style={{
              opacity: 0,
              color: i === BOOT_LINES.length - 1 ? 'var(--plasma-cyan)' : 'rgba(236,240,250,0.55)',
              letterSpacing: '0.08em',
            }}
          >
            <span style={{ color: 'rgba(0,200,255,0.4)', marginRight: '1rem' }}>{String(i).padStart(2,'0')}</span>
            {line}
          </div>
        ))}
      </div>

      {/* Progress bar container */}
      <div style={{ width: 'min(400px, 60vw)' }}>
        <div style={{
          height: '1px',
          background: 'rgba(255,255,255,0.08)',
          borderRadius: '1px',
          overflow: 'hidden',
          marginBottom: '0.75rem',
        }}>
          <div
            ref={progressRef}
            className="loading-bar"
            style={{ height: '100%', width: '0%', transition: 'width 0.1s linear' }}
          />
        </div>
        <div className="text-label">INITIALIZING UNIVERSE</div>
      </div>

      {/* Corner decorations */}
      <div style={{ position: 'absolute', top: '2rem', right: '2rem', color: 'var(--text-muted)', fontFamily: "'Space Mono',monospace", fontSize: '0.6rem', textAlign: 'right', lineHeight: 2 }}>
        <div>v2.1.0</div>
        <div>AI/ML BUILD</div>
        <div>2025</div>
      </div>
    </div>
  );
}
