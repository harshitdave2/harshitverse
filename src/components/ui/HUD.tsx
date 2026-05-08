'use client';

import { useState, useEffect } from 'react';
import { useUniverse } from '@/store/universe';

const NAV_ITEMS = [
  { id: 'galaxy', label: 'GALAXY', icon: '🌌' },
  { id: 'project', label: 'PROJECTS', icon: '🚀' },
  { id: 'skill', label: 'SKILLS', icon: '⚡' },
  { id: 'terminal', label: 'TERMINAL', icon: '💻' },
  { id: 'contact', label: 'CONTACT', icon: '📡' },
];

export default function HUD() {
  const { phase, activePlanet, terminalOpen, assistantOpen, toggleTerminal, toggleAssistant, setPhase, setActivePlanet } = useUniverse();
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour12: false }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (phase === 'loading') return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-40 font-mono">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-3 pointer-events-auto"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,8,0.8), transparent)' }}>
        
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full animate-pulse-glow" style={{ background: '#00f5ff' }} />
          <span className="font-orbitron text-sm font-bold tracking-widest text-glow-cyan">HARSHITVERSE</span>
          <span className="text-xs" style={{ color: 'rgba(0,245,255,0.4)' }}>v1.0</span>
        </div>

        {/* Center nav */}
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className="btn-cyber text-xs px-3 py-1.5"
              style={{
                opacity: (activePlanet === item.id || (item.id === 'galaxy' && phase === 'galaxy')) ? 1 : 0.5,
                borderColor: (activePlanet === item.id) ? '#00f5ff' : 'rgba(0,245,255,0.2)',
              }}
              onClick={() => {
                if (item.id === 'galaxy') {
                  setPhase('galaxy');
                  setActivePlanet(null);
                } else if (item.id === 'terminal') {
                  toggleTerminal();
                } else {
                  setActivePlanet(item.id as 'skill' | 'project' | 'research' | 'terminal' | 'contact');
                  setPhase('planet');
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right status */}
        <div className="flex items-center gap-4 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
          <span>{time}</span>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#00ff88' }} />
            <span>ONLINE</span>
          </div>
        </div>
      </div>

      {/* Left panel — breadcrumb */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-2 pointer-events-none">
        {['GALAXY CORE', activePlanet?.toUpperCase()].filter(Boolean).map((crumb, i) => (
          <div key={i} className="flex items-center gap-2 text-xs" style={{ color: 'rgba(0,245,255,0.5)' }}>
            {i > 0 && <span>↳</span>}
            <span style={{ letterSpacing: '0.15em' }}>{crumb}</span>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-6 py-3 pointer-events-auto"
        style={{ background: 'linear-gradient(to top, rgba(0,0,8,0.8), transparent)' }}>
        
        <div className="flex items-center gap-2 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
          <span>🖱️</span>
          <span>DRAG to explore · SCROLL to zoom · CLICK planets to explore</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="btn-cyber text-xs px-3 py-1.5"
            style={{ borderColor: terminalOpen ? '#00ff88' : 'rgba(0,245,255,0.2)' }}
            onClick={toggleTerminal}
          >
            [TERMINAL]
          </button>
          <button
            className="btn-cyber text-xs px-3 py-1.5"
            style={{ borderColor: assistantOpen ? '#8b00ff' : 'rgba(0,245,255,0.2)' }}
            onClick={toggleAssistant}
          >
            [AI ASSIST]
          </button>
          <a
            href="/resume.pdf"
            download
            className="btn-cyber text-xs px-3 py-1.5"
            style={{ borderColor: 'rgba(255,215,0,0.4)', color: '#ffd700' }}
          >
            [RESUME ↓]
          </a>
        </div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-16 left-6 w-4 h-4 border-t border-l" style={{ borderColor: 'rgba(0,245,255,0.2)' }} />
      <div className="absolute top-16 right-6 w-4 h-4 border-t border-r" style={{ borderColor: 'rgba(0,245,255,0.2)' }} />
      <div className="absolute bottom-16 left-6 w-4 h-4 border-b border-l" style={{ borderColor: 'rgba(0,245,255,0.2)' }} />
      <div className="absolute bottom-16 right-6 w-4 h-4 border-b border-r" style={{ borderColor: 'rgba(0,245,255,0.2)' }} />
    </div>
  );
}
