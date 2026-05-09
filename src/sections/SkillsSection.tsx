'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Constellation node positions (relative %)
const NODE_POSITIONS = [
  { x: 50, y: 50, hub: true, label: 'AI / ML', category: 'core' },
  { x: 20, y: 20, label: 'Python',      category: 'language' },
  { x: 80, y: 22, label: 'TypeScript',  category: 'language' },
  { x: 15, y: 55, label: 'PyTorch',     category: 'ai' },
  { x: 85, y: 55, label: 'TensorFlow',  category: 'ai' },
  { x: 25, y: 82, label: 'LangChain',   category: 'ai' },
  { x: 75, y: 82, label: 'OpenCV',      category: 'tools' },
  { x: 50, y: 15, label: 'FastAPI',     category: 'framework' },
  { x: 10, y: 35, label: 'Docker',      category: 'tools' },
  { x: 90, y: 38, label: 'Next.js',     category: 'framework' },
  { x: 40, y: 88, label: 'FAISS',       category: 'tools' },
  { x: 62, y: 88, label: 'HuggingFace', category: 'ai' },
];

const EDGES = [
  [0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[0,11],
];

const CAT_COLORS: Record<string, string> = {
  core:      '#00C8FF',
  language:  '#7B2FBE',
  ai:        '#00C8FF',
  framework: '#E8951A',
  tools:     'rgba(236,240,250,0.5)',
};

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef     = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Animate edges drawing
      const edges = svgRef.current?.querySelectorAll('.edge-line') ?? [];
      if (edges.length) gsap.fromTo(edges,
        { strokeDashoffset: 200 },
        {
          strokeDashoffset: 0,
          duration: 1.2,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Animate nodes
      const nodes = svgRef.current?.querySelectorAll('.constellation-node') ?? [];
      if (nodes.length) gsap.fromTo(nodes,
        { scale: 0, opacity: 0 },
        {
          scale: 1, opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'back.out(1.7)',
          delay: 0.3,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Title
      gsap.fromTo('.skills-title',
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', toggleActions: 'play none none reverse' }
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="section-skills"
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '10vh 8vw',
        zIndex: 10,
      }}
    >
      {/* Two-column: title left, constellation right */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '4vw',
        alignItems: 'center',
        width: '100%',
      }}>

        {/* Left — Title block */}
        <div className="skills-title">
          <div className="text-label" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '32px', height: '1px', background: 'var(--nova-gold)' }} />
            SKILL MATRIX — INITIALIZED
          </div>
          <h2 className="text-section-title" style={{ marginBottom: '2rem' }}>
            The<br />
            <span className="text-glow-purple">Constellation.</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.75, maxWidth: '380px' }}>
            A web of interconnected AI, ML, and engineering skills. Each node represents a tool I wield daily.
          </p>

          {/* Category legend */}
          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { color: '#00C8FF', label: 'Core / AI' },
              { color: '#7B2FBE', label: 'Languages' },
              { color: '#E8951A', label: 'Frameworks' },
              { color: 'rgba(236,240,250,0.5)', label: 'Tools' },
            ].map((c) => (
              <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: c.color, boxShadow: `0 0 6px ${c.color}` }} />
                <span className="text-label" style={{ letterSpacing: '0.1em' }}>{c.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Constellation SVG (contained, no overflow bleed) */}
        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '520px',
          margin: '0 auto',
          overflow: 'hidden',
          borderRadius: '4px',
        }}>
          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            style={{ width: '100%', height: 'auto', aspectRatio: '1' }}
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Edges */}
            {EDGES.map(([a, b], i) => {
              const na = NODE_POSITIONS[a], nb = NODE_POSITIONS[b];
              return (
                <line
                  key={i}
                  className="edge-line"
                  x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
                  stroke="rgba(0,200,255,0.18)"
                  strokeWidth="0.25"
                  strokeDasharray="200"
                  strokeDashoffset="200"
                />
              );
            })}

            {/* Nodes */}
            {NODE_POSITIONS.map((n, i) => {
              const color = CAT_COLORS[n.category] ?? '#fff';
              const isHub = n.hub;
              const isHov = hovered === i;
              return (
                <g
                  key={i}
                  className="constellation-node"
                  style={{ cursor: 'pointer', transformOrigin: `${n.x}px ${n.y}px`, transform: 'scale(0)', opacity: 0 }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Outer pulse ring */}
                  {isHov && (
                    <circle cx={n.x} cy={n.y} r={isHub ? 5 : 3.5} fill="none" stroke={color} strokeWidth="0.4" opacity="0.5">
                      <animate attributeName="r" values={isHub ? "4;6;4" : "2.5;4.5;2.5"} dur="1.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.5;0;0.5" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                  )}
                  {/* Main dot */}
                  <circle
                    cx={n.x} cy={n.y}
                    r={isHub ? 2.8 : 1.6}
                    fill={isHub ? color : 'none'}
                    stroke={color}
                    strokeWidth={isHub ? 0 : 0.45}
                    opacity={isHov ? 1 : 0.8}
                  />
                  {/* Label */}
                  <text
                    x={n.x}
                    y={n.y + (isHub ? 5 : 3.8)}
                    textAnchor="middle"
                    fontSize={isHub ? 3.2 : 2.6}
                    fill={color}
                    fontFamily="'Space Mono',monospace"
                    opacity={isHov || isHub ? 1 : 0.6}
                    style={{ userSelect: 'none' }}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

      </div>
    </section>
  );
}
