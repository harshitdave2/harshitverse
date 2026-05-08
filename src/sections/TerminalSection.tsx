'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '@/data/profile';

type Line = { type: 'sys' | 'cmd' | 'out'; text: string };

const BOOT_SEQUENCE: Line[] = [
  { type: 'sys', text: '█████████████████████████████████████████' },
  { type: 'sys', text: 'HARSHIT AI SYSTEM v2.1 // INITIALIZING...' },
  { type: 'sys', text: '█████████████████████████████████████████' },
  { type: 'sys', text: '' },
  { type: 'sys', text: '[OK] Neural subsystems online' },
  { type: 'sys', text: '[OK] Knowledge base loaded — 50K+ LOC indexed' },
  { type: 'sys', text: '[OK] LLM interface connected' },
  { type: 'sys', text: '[OK] Autonomous agent layer active' },
  { type: 'sys', text: '' },
  { type: 'sys', text: 'Type "help" for available commands.' },
  { type: 'sys', text: '' },
];

const COMMANDS: Record<string, string> = {
  help: [
    'Available commands:',
    '  whoami    — operator profile',
    '  skills    — technical stack',
    '  projects  — built systems',
    '  contact   — transmission gateway',
    '  clear     — reset terminal',
  ].join('\n'),
  whoami:   profile.terminalResponses.about,
  skills:   profile.terminalResponses.skills,
  projects: `AutoDev · Artino · Medical Chatbot\nFace Mask Detection · Movie Recommender\nAI Image Traceability\n\nType a project name for details.`,
  contact:  profile.terminalResponses.contact,
};

export default function TerminalSection() {
  const sectionRef   = useRef<HTMLElement>(null);
  const terminalRef  = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);
  const outputRef    = useRef<HTMLDivElement>(null);
  const [lines, setLines]       = useState<Line[]>([]);
  const [input, setInput]       = useState('');
  const [booted, setBooted]     = useState(false);

  // Run boot sequence once on scroll into view
  const runBoot = useCallback(() => {
    if (booted) return;
    setBooted(true);
    BOOT_SEQUENCE.forEach((line, i) => {
      setTimeout(() => {
        setLines((prev) => [...prev, line]);
      }, i * 90);
    });
  }, [booted]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 60%',
      onEnter: runBoot,
    });
  }, [runBoot]);

  // Auto-scroll output
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;

    setLines((prev) => [...prev, { type: 'cmd', text: `> ${input}` }]);

    if (cmd === 'clear') {
      setLines([]);
    } else if (COMMANDS[cmd]) {
      const out = COMMANDS[cmd];
      out.split('\n').forEach((line, i) => {
        setTimeout(() => {
          setLines((prev) => [...prev, { type: 'out', text: line }]);
        }, i * 40);
      });
    } else {
      setLines((prev) => [
        ...prev,
        { type: 'out', text: `Command not found: "${cmd}". Type "help".` },
      ]);
    }
    setInput('');
  };

  useEffect(() => {
    gsap.fromTo('.terminal-reveal',
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', toggleActions: 'play none none reverse' }
      }
    );
  }, []);

  return (
    <section
      ref={sectionRef}
      id="section-terminal"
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
      <div className="terminal-reveal" style={{ maxWidth: '760px', width: '100%' }}>
        {/* Label */}
        <div className="text-label" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#00FF88' }}>
          <div style={{ width: '32px', height: '1px', background: '#00FF88' }} />
          CLASSIFIED SYSTEM — TERMINAL ACCESS GRANTED
        </div>
        <h2 className="text-section-title" style={{ marginBottom: '2.5rem' }}>
          Speak to<br />
          <span style={{ color: '#00FF88', textShadow: '0 0 20px rgba(0,255,136,0.5)' }}>The Machine.</span>
        </h2>

        {/* Terminal window */}
        <div
          ref={terminalRef}
          style={{
            position: 'relative',
            background: 'rgba(2,8,2,0.95)',
            border: '1px solid rgba(0,255,136,0.2)',
            borderRadius: '4px',
            overflow: 'hidden',
            fontFamily: "'Space Mono',monospace",
          }}
        >
          {/* Title bar */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 16px',
            background: 'rgba(0,255,136,0.05)',
            borderBottom: '1px solid rgba(0,255,136,0.12)',
          }}>
            {['#FF5F57','#FEBC2E','#28C840'].map((c, i) => (
              <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.8 }} />
            ))}
            <span style={{ marginLeft: '0.5rem', fontSize: '0.65rem', letterSpacing: '0.15em', color: 'rgba(0,255,136,0.5)' }}>
              HARSHIT AI — SECURE SHELL
            </span>
          </div>

          {/* Output */}
          <div
            ref={outputRef}
            className="scrollable"
            style={{ padding: '1.25rem 1.5rem', height: '320px', overflowY: 'auto' }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className="terminal-line"
                style={{
                  fontSize: '0.78rem',
                  lineHeight: 1.75,
                  color: line.type === 'sys' ? 'rgba(0,255,136,0.7)'
                       : line.type === 'cmd' ? 'var(--plasma-cyan)'
                       : 'rgba(236,240,250,0.8)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {line.text || '\u00A0'}
              </div>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.85rem 1.5rem',
              borderTop: '1px solid rgba(0,255,136,0.1)',
              background: 'rgba(0,255,136,0.02)',
            }}
          >
            <span style={{ color: 'rgba(0,255,136,0.6)', fontSize: '0.78rem' }}>❯</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="enter command..."
              autoComplete="off"
              spellCheck={false}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--plasma-cyan)',
                fontSize: '0.78rem',
                fontFamily: "'Space Mono',monospace",
              }}
            />
            <span className="animate-blink" style={{ color: 'rgba(0,255,136,0.7)', fontSize: '0.78rem' }}>█</span>
          </form>
          {/* CRT overlay */}
          <div className="crt-overlay" />
        </div>
      </div>
    </section>
  );
}
