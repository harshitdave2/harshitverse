'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToSectionId } from '@/data/sections';

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef   = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const ctaRef      = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Stagger each character
      const chars = titleRef.current?.querySelectorAll('.hero-char');
      if (chars) {
        gsap.fromTo(chars,
          { y: 90, opacity: 0, rotateX: -40 },
          {
            y: 0, opacity: 1, rotateX: 0,
            duration: 1.2,
            stagger: 0.05,
            ease: 'power4.out',
            delay: 0.3,
          }
        );
      }
      gsap.fromTo(subtitleRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, ease: 'power3.out', delay: 1.1 }
      );
      gsap.fromTo(ctaRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 1.5 }
      );

      // Fade out on scroll
      if (sectionRef.current) {
        gsap.to(sectionRef.current, {
          opacity: 0,
          y: -60,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const letters = 'HARSHITVERSE'.split('');

  return (
    <section
      ref={sectionRef}
      id="section-hero"
      style={{
        position: 'relative',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '0 8vw',
        zIndex: 10,
        perspective: '1000px',
      }}
    >
      {/* Top label */}
      <div className="text-label" style={{ marginBottom: '2rem', color: 'var(--plasma-cyan)' }}>
        <span style={{ marginRight: '1rem', opacity: 0.5 }}>◈</span>
        AI · ML · ENGINEERING STUDENT
        <span style={{ marginLeft: '1rem', opacity: 0.5 }}>◈</span>
      </div>

      {/* Hero title — character-split */}
      <div
        ref={titleRef}
        className="text-hero"
        style={{ overflow: 'hidden', display: 'flex', gap: '0.02em', flexWrap: 'wrap', transformStyle: 'preserve-3d' }}
      >
        {letters.map((l, i) => (
          <span
            key={i}
            className="hero-char"
            style={{
              display: 'inline-block',
              color: i < 7 ? 'var(--stellar-white)' : 'var(--plasma-cyan)',
              opacity: 0,
              textShadow: i >= 7 ? '0 0 40px rgba(0,200,255,0.5)' : 'none',
            }}
          >
            {l}
          </span>
        ))}
      </div>

      {/* Subtitle */}
      <div ref={subtitleRef} style={{ marginTop: '2.5rem', maxWidth: '520px' }}>
        <p className="font-display" style={{
          fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)',
          fontWeight: 400,
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
        }}>
          Building the future,{' '}
          <span style={{ color: 'var(--stellar-white)' }}>one neural network at a time.</span>
        </p>
      </div>

      {/* CTA */}
      <div ref={ctaRef} style={{ display: 'flex', gap: '1rem', marginTop: '3rem', flexWrap: 'wrap' }}>
        <button className="btn-cinematic" onClick={() => window.scrollBy({ top: window.innerHeight, behavior: 'smooth' })}>
          <span>Enter the Universe</span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
        <button className="btn-ghost" onClick={() => scrollToSectionId('section-projects')}>
          View Projects
        </button>
      </div>

      {/* Scroll hint */}
      <div style={{
        position: 'absolute', bottom: '3rem', left: '8vw',
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        color: 'var(--text-muted)', fontSize: '0.65rem',
        fontFamily: "'Space Mono', monospace", letterSpacing: '0.2em',
        textTransform: 'uppercase',
      }}>
        <div style={{
          width: '1px', height: '48px',
          background: 'linear-gradient(to bottom, transparent, var(--plasma-cyan))',
        }} />
        Scroll to explore
      </div>

      {/* Scan line sweep */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(0deg, transparent 49%, rgba(0,200,255,0.015) 50%, transparent 51%)',
        backgroundSize: '100% 4px',
        pointerEvents: 'none', zIndex: 1,
      }} />
    </section>
  );
}
