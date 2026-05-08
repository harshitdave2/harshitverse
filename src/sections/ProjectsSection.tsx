'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '@/data/projects';

export default function ProjectsSection() {
  const sectionRef  = useRef<HTMLElement>(null);
  const trackRef    = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Reveal header
      gsap.fromTo('.projects-header',
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', toggleActions: 'play none none reverse' }
        }
      );

      // Cards stagger in
      gsap.fromTo('.project-card',
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', toggleActions: 'play none none reverse' }
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="section-projects"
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
      {/* Header */}
      <div className="projects-header" style={{ marginBottom: '4rem' }}>
        <div className="text-label" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '32px', height: '1px', background: 'var(--aurora-purple)' }} />
          PROJECTS UNIVERSE — 6 SYSTEMS
        </div>
        <h2 className="text-section-title">
          What I've<br />
          <span className="text-glow-purple">Built.</span>
        </h2>
      </div>

      {/* Project grid */}
      <div
        ref={trackRef}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%,340px), 1fr))',
          gap: '1.5rem',
        }}
      >
        {projects.map((p, i) => (
          <div
            key={p.id}
            className="project-card holo-panel"
            style={{
              padding: '2rem',
              cursor: 'pointer',
              transition: 'transform 0.4s var(--ease-cinema), box-shadow 0.4s',
              borderColor: active === i ? `${p.color}40` : undefined,
            }}
            onMouseEnter={(e) => {
              setActive(i);
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-6px)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = `0 20px 60px ${p.color}18`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
            }}
          >
            {/* Category + year */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <span className="tech-badge" style={{ color: p.color, borderColor: `${p.color}30`, background: `${p.color}08` }}>
                {p.category}
              </span>
              <span className="text-label" style={{ color: 'var(--text-muted)' }}>{p.year}</span>
            </div>

            {/* Icon + title */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '2rem', lineHeight: 1 }}>{p.icon}</span>
              <div>
                <h3 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--stellar-white)' }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: '0.78rem', color: p.color, fontFamily: "'Space Mono',monospace", letterSpacing: '0.05em' }}>
                  {p.subtitle}
                </p>
              </div>
            </div>

            {/* Description */}
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              {p.description}
            </p>

            {/* Tech stack */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.5rem' }}>
              {p.tech.slice(0, 4).map((t) => (
                <span key={t} className="tech-badge">{t}</span>
              ))}
              {p.tech.length > 4 && (
                <span className="tech-badge" style={{ color: 'var(--text-muted)' }}>+{p.tech.length - 4}</span>
              )}
            </div>

            {/* Links */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontFamily: "'Space Mono',monospace", letterSpacing: '0.1em', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--stellar-white)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
              >
                ↗ GitHub
              </a>
              {p.demo !== '#' && (
                <a
                  href={p.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: p.color, fontSize: '0.75rem', fontFamily: "'Space Mono',monospace", letterSpacing: '0.1em', textDecoration: 'none' }}
                >
                  ↗ Live Demo
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
