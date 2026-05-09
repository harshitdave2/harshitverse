'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '@/data/profile';

type Line = { type: 'sys' | 'cmd' | 'out' | 'err'; text: string };

const BOOT_SEQUENCE: Line[] = [
  { type: 'sys', text: '╔══════════════════════════════════════════╗' },
  { type: 'sys', text: '║  HARSHIT AI SYSTEM  v2.1  ·  SECURE BOOT ║' },
  { type: 'sys', text: '╚══════════════════════════════════════════╝' },
  { type: 'sys', text: '' },
  { type: 'sys', text: '[INIT] Neural subsystems.............. OK' },
  { type: 'sys', text: '[INIT] Knowledge base (50K+ LOC)...... OK' },
  { type: 'sys', text: '[INIT] LLM interface.................. OK' },
  { type: 'sys', text: '[INIT] Autonomous agent layer......... OK' },
  { type: 'sys', text: '[INIT] Memory & context store......... OK' },
  { type: 'sys', text: '' },
  { type: 'sys', text: 'All systems operational. Type "help" to begin.' },
  { type: 'sys', text: '' },
];

const COMMANDS: Record<string, string> = {
  help: [
    'AVAILABLE COMMANDS',
    '──────────────────',
    '  whoami    →  operator profile',
    '  skills    →  technical stack',
    '  projects  →  built systems',
    '  contact   →  transmission gateway',
    '  status    →  system diagnostics',
    '  clear     →  reset terminal',
  ].join('\n'),
  whoami:   profile.terminalResponses.about,
  skills:   profile.terminalResponses.skills,
  projects: `AutoDev · Artino · Medical Chatbot\nFace Mask Detection · Movie Recommender · AI Image Traceability\n\nType a project name for more details.`,
  contact:  profile.terminalResponses.contact,
  status: [
    'SYSTEM DIAGNOSTICS',
    '──────────────────',
    '  Neural Load     ████████░░  78%',
    '  Memory Usage    ██████░░░░  60%',
    '  Inference Speed ████████████ 12ms avg',
    '  Agent Status    ● ACTIVE',
    '  Uptime          ∞  (always on)',
  ].join('\n'),
};

// System status metrics for the right panel
const METRICS = [
  { label: 'Neural Load', value: 78,  color: '#00C8FF', unit: '%' },
  { label: 'Memory',      value: 62,  color: '#7B2FBE', unit: '%' },
  { label: 'Inference',   value: 94,  color: '#00FF88', unit: '%' },
  { label: 'Agent Link',  value: 100, color: '#E8951A', unit: '%' },
];

export default function TerminalSection() {
  const sectionRef   = useRef<HTMLElement>(null);
  const outputRef    = useRef<HTMLDivElement>(null);
  const inputRef     = useRef<HTMLInputElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [booted, setBooted] = useState(false);
  const [time, setTime]     = useState('');

  // Live clock
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Boot once on scroll into view
  const runBoot = useCallback(() => {
    if (booted) return;
    setBooted(true);
    BOOT_SEQUENCE.forEach((line, i) => {
      setTimeout(() => setLines((prev) => [...prev, line]), i * 80);
    });
  }, [booted]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 65%',
      onEnter: runBoot,
    });
  }, [runBoot]);

  // GSAP reveal animation
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo('.terminal-reveal',
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 1.0, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', toggleActions: 'play none none reverse' }
        }
      );
      gsap.fromTo('.status-panel',
        { opacity: 0, x: 30 },
        {
          opacity: 1, x: 0, duration: 0.9, ease: 'power3.out', delay: 0.25,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 75%', toggleActions: 'play none none reverse' }
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  // Auto-scroll terminal output
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;

    setLines((prev) => [...prev, { type: 'cmd', text: `❯ ${input}` }]);

    if (cmd === 'clear') {
      setLines([]);
    } else if (COMMANDS[cmd]) {
      const out = COMMANDS[cmd];
      out.split('\n').forEach((line, i) => {
        setTimeout(() => {
          setLines((prev) => [...prev, { type: 'out', text: line }]);
        }, i * 35);
      });
    } else {
      setLines((prev) => [
        ...prev,
        { type: 'err', text: `✕  Command not found: "${cmd}". Type "help".` },
      ]);
    }
    setInput('');
  };

  const lineColor = (type: Line['type']) => {
    if (type === 'sys') return 'rgba(0,255,136,0.65)';
    if (type === 'cmd') return 'var(--plasma-cyan)';
    if (type === 'err') return '#FF5F7A';
    return 'rgba(236,240,250,0.8)';
  };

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
        padding: '10vh 8vw',
        zIndex: 10,
      }}
    >
      {/* Section label */}
      <div className="text-label" style={{
        marginBottom: '1rem',
        display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#00FF88'
      }}>
        <div style={{ width: '32px', height: '1px', background: '#00FF88' }} />
        CLASSIFIED SYSTEM — TERMINAL ACCESS GRANTED
      </div>

      <h2 className="text-section-title" style={{ marginBottom: '2.5rem' }}>
        Speak to<br />
        <span style={{ color: '#00FF88', textShadow: '0 0 24px rgba(0,255,136,0.45)' }}>The Machine.</span>
      </h2>

      {/* ── Two-column command center layout ──────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr min(320px, 35%)',
        gap: '1.5rem',
        alignItems: 'start',
      }}>

        {/* ── LEFT: Terminal window ──────────────────────────────────────── */}
        <div
          className="terminal-reveal"
          style={{
            position: 'relative',
            background: 'rgba(2,10,4,0.96)',
            border: '1px solid rgba(0,255,136,0.18)',
            borderRadius: '4px',
            overflow: 'hidden',
            fontFamily: "'Space Mono',monospace",
            boxShadow: '0 0 40px rgba(0,255,136,0.04), inset 0 0 30px rgba(0,0,0,0.5)',
          }}
        >
          {/* Title bar */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 16px',
            background: 'rgba(0,255,136,0.04)',
            borderBottom: '1px solid rgba(0,255,136,0.1)',
          }}>
            {['#FF5F57','#FEBC2E','#28C840'].map((c, i) => (
              <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.8 }} />
            ))}
            <span style={{
              marginLeft: '0.75rem', fontSize: '0.6rem',
              letterSpacing: '0.15em', color: 'rgba(0,255,136,0.45)',
            }}>
              HARSHIT-AI — SECURE SHELL — {time}
            </span>
            {/* Live indicator */}
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div className="animate-blink" style={{
                width: '6px', height: '6px', borderRadius: '50%',
                background: '#00FF88', boxShadow: '0 0 6px #00FF88',
              }} />
              <span style={{ fontSize: '0.55rem', letterSpacing: '0.12em', color: 'rgba(0,255,136,0.4)' }}>LIVE</span>
            </div>
          </div>

          {/* Output */}
          <div
            ref={outputRef}
            className="scrollable"
            style={{ padding: '1.25rem 1.5rem', height: '340px', overflowY: 'auto' }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className="terminal-line"
                style={{
                  fontSize: '0.76rem',
                  lineHeight: 1.8,
                  color: lineColor(line.type),
                  whiteSpace: 'pre-wrap',
                }}
              >
                {line.text || '\u00A0'}
              </div>
            ))}
            {/* Blinking cursor at end */}
            <span className="animate-blink" style={{ color: 'rgba(0,255,136,0.7)', fontSize: '0.76rem' }}>█</span>
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.85rem 1.5rem',
              borderTop: '1px solid rgba(0,255,136,0.08)',
              background: 'rgba(0,255,136,0.015)',
            }}
          >
            <span style={{ color: 'rgba(0,255,136,0.55)', fontSize: '0.76rem' }}>❯</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="enter command..."
              autoComplete="off"
              spellCheck={false}
              onClick={() => inputRef.current?.focus()}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--plasma-cyan)',
                fontSize: '0.76rem',
                fontFamily: "'Space Mono',monospace",
              }}
            />
          </form>

          {/* CRT overlay */}
          <div className="crt-overlay" />
        </div>

        {/* ── RIGHT: System status panel ────────────────────────────────── */}
        <div className="status-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Status header */}
          <div style={{
            background: 'rgba(2,10,4,0.90)',
            border: '1px solid rgba(0,255,136,0.12)',
            borderRadius: '4px',
            padding: '1.25rem',
            fontFamily: "'Space Mono',monospace",
          }}>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'rgba(0,255,136,0.4)', marginBottom: '1rem' }}>
              SYSTEM STATUS
            </div>
            {METRICS.map((m) => (
              <div key={m.label} style={{ marginBottom: '1rem' }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: '0.62rem', letterSpacing: '0.08em',
                  color: 'rgba(236,240,250,0.5)', marginBottom: '4px',
                }}>
                  <span>{m.label}</span>
                  <span style={{ color: m.color }}>{m.value}{m.unit}</span>
                </div>
                <div style={{
                  width: '100%', height: '2px',
                  background: 'rgba(255,255,255,0.06)', borderRadius: '1px',
                }}>
                  <div style={{
                    width: `${m.value}%`, height: '100%',
                    background: m.color,
                    boxShadow: `0 0 6px ${m.color}`,
                    borderRadius: '1px',
                    transition: 'width 1s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Active processes */}
          <div style={{
            background: 'rgba(2,10,4,0.90)',
            border: '1px solid rgba(0,255,136,0.12)',
            borderRadius: '4px',
            padding: '1.25rem',
            fontFamily: "'Space Mono',monospace",
          }}>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'rgba(0,255,136,0.4)', marginBottom: '1rem' }}>
              ACTIVE PROCESSES
            </div>
            {[
              { pid: '0x01', name: 'neural.core',    state: 'RUNNING' },
              { pid: '0x02', name: 'llm.inference',  state: 'ACTIVE' },
              { pid: '0x03', name: 'agent.loop',     state: 'OBSERVE' },
              { pid: '0x04', name: 'memory.store',   state: 'IDLE' },
            ].map((proc) => (
              <div key={proc.pid} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: '0.6rem', fontSize: '0.6rem', letterSpacing: '0.05em',
              }}>
                <span style={{ color: 'rgba(0,255,136,0.35)' }}>{proc.pid}</span>
                <span style={{ color: 'rgba(236,240,250,0.55)', flex: 1, marginLeft: '0.75rem' }}>{proc.name}</span>
                <span className="animate-blink" style={{
                  color: proc.state === 'RUNNING' || proc.state === 'ACTIVE' ? '#00FF88' : 'rgba(236,240,250,0.3)',
                  fontSize: '0.55rem', letterSpacing: '0.1em',
                }}>
                  {proc.state}
                </span>
              </div>
            ))}
          </div>

          {/* Agent log */}
          <div style={{
            background: 'rgba(2,10,4,0.90)',
            border: '1px solid rgba(0,255,136,0.12)',
            borderRadius: '4px',
            padding: '1.25rem',
            fontFamily: "'Space Mono',monospace",
          }}>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'rgba(0,255,136,0.4)', marginBottom: '1rem' }}>
              AGENT LOG
            </div>
            {[
              '→ Observing environment...',
              '→ Planning next action...',
              '→ Awaiting input signal.',
            ].map((log, i) => (
              <div key={i} style={{
                fontSize: '0.6rem', letterSpacing: '0.04em',
                color: 'rgba(0,255,136,0.4)',
                marginBottom: '0.5rem', lineHeight: 1.6,
              }}>
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
