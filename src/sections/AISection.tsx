'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '@/data/profile';

export default function AISection() {
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef   = useRef<HTMLDivElement>(null);
  const titleRef   = useRef<HTMLDivElement>(null);
  const statsRef   = useRef<HTMLDivElement>(null);
  const streamsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          end: 'bottom 20%',
          toggleActions: 'play none none reverse',
        },
      });

      tl.fromTo(labelRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
        .fromTo(titleRef.current, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.2')
        .fromTo(streamsRef.current, { opacity: 0 }, { opacity: 1, duration: 0.8 }, '-=0.4')
        .fromTo(statsRef.current?.querySelectorAll('.stat-item') ?? [],
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, stagger: 0.12, duration: 0.6, ease: 'power2.out' },
          '-=0.3'
        );

      // Counter animation
      if (statsRef.current) {
        statsRef.current.querySelectorAll('.stat-number').forEach((el) => {
          const target = el.getAttribute('data-target') ?? '0';
          const isInfinity = target === '∞';
          if (isInfinity) return;
          const num = parseInt(target.replace(/\D/g, ''));
          const suffix = target.replace(/[0-9]/g, '');
          gsap.fromTo({ val: 0 }, { val: num }, {
            val: num,
            duration: 1.5,
            ease: 'power2.out',
            delay: 0.8,
            onUpdate: function() {
              el.textContent = Math.floor(this.targets()[0].val) + suffix;
            },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
              toggleActions: 'play none none reset',
            },
          });
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="section-ai"
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '12vh 8vw',
        zIndex: 10,
      }}
    >
      <div style={{ maxWidth: '640px' }}>
        {/* Label */}
        <div ref={labelRef} className="text-label" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '32px', height: '1px', background: 'var(--plasma-cyan)' }} />
          INTELLIGENCE CORE — ACTIVE
        </div>

        {/* Title */}
        <div ref={titleRef}>
          <h2 className="text-section-title" style={{ marginBottom: '1.5rem' }}>
            AI Systems<br />
            <span className="text-glow-cyan">That Think.</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.75, marginBottom: '3rem' }}>
            {profile.bio}
          </p>
        </div>

        {/* Data streams (decorative SVG) */}
        <div ref={streamsRef} style={{ position: 'relative', marginBottom: '3rem' }}>
          <svg width="100%" height="2" style={{ overflow: 'visible' }}>
            <line x1="0" y1="1" x2="100%" y2="1" stroke="rgba(0,200,255,0.15)" strokeWidth="1" />
            {[20, 40, 60, 80].map((pct) => (
              <circle key={pct} cx={`${pct}%`} cy="1" r="3" fill="var(--plasma-cyan)" opacity="0.5">
                <animate attributeName="opacity" values="0.2;0.8;0.2" dur={`${1.5 + pct/40}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </svg>
        </div>

        {/* Stats */}
        <div
          ref={statsRef}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}
        >
          {profile.stats.map((s) => (
            <div key={s.label} className="stat-item holo-panel" style={{ padding: '1.5rem' }}>
              <div
                className="stat-number font-display"
                data-target={s.value}
                style={{
                  fontSize: '2.2rem',
                  fontWeight: 800,
                  color: 'var(--plasma-cyan)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                  marginBottom: '0.5rem',
                }}
              >
                {s.value}
              </div>
              <div className="text-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
