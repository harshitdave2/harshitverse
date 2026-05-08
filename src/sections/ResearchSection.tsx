'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const RESEARCH_ITEMS = [
  {
    title: 'Large Language Models & RAG Architectures',
    desc: 'Studying retrieval-augmented generation pipelines and their application in domain-specific knowledge bases.',
    status: 'ACTIVE',
    category: 'NLP / LLMs',
    icon: '🧠',
  },
  {
    title: 'Autonomous Agent Frameworks',
    desc: 'Exploring observe-plan-act-reflect cycles for self-correcting AI systems with tool use and memory.',
    status: 'ACTIVE',
    category: 'AI Agents',
    icon: '🤖',
  },
  {
    title: 'Computer Vision & YOLO-based Detection',
    desc: 'Real-time object detection and tracking for video streams using fine-tuned transformer-based models.',
    status: 'ONGOING',
    category: 'CV',
    icon: '👁️',
  },
  {
    title: 'AI Image Forensics & Watermarking',
    desc: 'Cryptographic and perceptual techniques for tracing AI-generated content provenance.',
    status: 'COMPLETE',
    category: 'AI Security',
    icon: '🔐',
  },
  {
    title: 'Edge AI & Model Quantization',
    desc: 'Deploying compressed LLMs and vision models on resource-constrained hardware for offline inference.',
    status: 'ONGOING',
    category: 'Edge AI',
    icon: '⚡',
  },
  {
    title: 'Multimodal AI Systems',
    desc: 'Building systems that reason across text, image, and audio modalities in a unified pipeline.',
    status: 'PLANNED',
    category: 'Multimodal',
    icon: '🌐',
  },
];

const STATUS_COLORS: Record<string, string> = {
  ACTIVE:   '#00C8FF',
  ONGOING:  '#E8951A',
  COMPLETE: '#00FF88',
  PLANNED:  'rgba(236,240,250,0.4)',
};

export default function ResearchSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo('.research-header',
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', toggleActions: 'play none none reverse' }
        }
      );
      gsap.fromTo('.research-card',
        { opacity: 0, y: 40, scale: 0.97 },
        {
          opacity: 1, y: 0, scale: 1,
          stagger: 0.1, duration: 0.7, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 65%', toggleActions: 'play none none reverse' }
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="section-research"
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
      <div className="research-header" style={{ marginBottom: '4rem' }}>
        <div className="text-label" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '32px', height: '1px', background: 'var(--nova-gold)' }} />
          RESEARCH STATION — HARSHIT DAVE
        </div>
        <h2 className="text-section-title">
          What I'm<br />
          <span className="text-glow-gold">Studying.</span>
        </h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%,320px), 1fr))', gap: '1.25rem' }}>
        {RESEARCH_ITEMS.map((item) => (
          <div
            key={item.title}
            className="research-card"
            style={{
              position: 'relative',
              padding: '1.75rem',
              background: 'rgba(5,5,16,0.75)',
              border: '1px solid rgba(232,149,26,0.12)',
              borderRadius: '2px',
              transition: 'border-color 0.3s, transform 0.3s',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(232,149,26,0.35)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(232,149,26,0.12)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
            }}
          >
            {/* Top scan line */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg,transparent,rgba(232,149,26,0.4),transparent)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                <span className="tech-badge" style={{ color: 'var(--nova-gold)', borderColor: 'rgba(232,149,26,0.25)', background: 'rgba(232,149,26,0.07)' }}>
                  {item.category}
                </span>
                <span style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: '0.58rem',
                  letterSpacing: '0.15em',
                  color: STATUS_COLORS[item.status] ?? '#fff',
                }}>
                  ● {item.status}
                </span>
              </div>
            </div>

            <h3 className="font-display" style={{ fontSize: '0.98rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--stellar-white)', lineHeight: 1.4 }}>
              {item.title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', lineHeight: 1.7 }}>
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
