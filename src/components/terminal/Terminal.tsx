'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUniverse } from '@/store/universe';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'system';
  content: string;
}

const MATRIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*()_+-=[]{}|;:,.<>?';

function matrixOutput(): string[] {
  return Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 60 }, () => MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]).join('')
  );
}

function getCommandOutput(cmd: string): TerminalLine[] {
  const command = cmd.trim().toLowerCase();

  const outputs: Record<string, TerminalLine[]> = {
    help: [
      { type: 'system', content: '╔════════════════════════════════════╗' },
      { type: 'system', content: '║      HARSHITVERSE COMMAND CENTER   ║' },
      { type: 'system', content: '╚════════════════════════════════════╝' },
      { type: 'output', content: '' },
      { type: 'output', content: '  about      →  About Harshit Dave' },
      { type: 'output', content: '  skills     →  Technical skill matrix' },
      { type: 'output', content: '  projects   →  View all projects' },
      { type: 'output', content: '  github     →  Open GitHub profile' },
      { type: 'output', content: '  contact    →  Contact information' },
      { type: 'output', content: '  resume     →  Download resume' },
      { type: 'output', content: '  matrix     →  Enter the matrix' },
      { type: 'output', content: '  hack       →  [RESTRICTED]' },
      { type: 'output', content: '  clear      →  Clear terminal' },
      { type: 'output', content: '' },
    ],
    about: [
      ...profile.terminalResponses.about.split('\n').map((line) => ({ type: 'output' as const, content: line })),
    ],
    skills: [
      ...profile.terminalResponses.skills.split('\n').map((line) => ({ type: 'output' as const, content: line })),
    ],
    contact: [
      ...profile.terminalResponses.contact.split('\n').map((line) => ({ type: 'output' as const, content: line })),
    ],
    projects: [
      { type: 'system', content: '╔════════════════════════════════════╗' },
      { type: 'system', content: '║         PROJECT MANIFEST           ║' },
      { type: 'system', content: '╚════════════════════════════════════╝' },
      { type: 'output', content: '' },
      ...projects.map((p) => ({
        type: 'output' as const,
        content: `  [${p.year}] ${p.title} — ${p.subtitle}`,
      })),
      { type: 'output', content: '' },
      { type: 'output', content: '  → Click PROJECT PLANET to explore interactively' },
    ],
    github: [
      { type: 'output', content: '  Opening GitHub profile...' },
      { type: 'output', content: '  → github.com/harshitdave' },
    ],
    resume: [
      { type: 'output', content: '  Initiating resume download...' },
      { type: 'output', content: '  ████████████████████ 100%' },
      { type: 'output', content: '  Resume downloaded successfully.' },
    ],
    matrix: [
      ...matrixOutput().map((line) => ({ type: 'output' as const, content: line })),
      { type: 'system', content: '  > Wake up, Neo...' },
      { type: 'system', content: '  > The Matrix has you.' },
    ],
    hack: [
      { type: 'error', content: '  ACCESS DENIED — CLEARANCE LEVEL INSUFFICIENT' },
      { type: 'error', content: '  ██████████████████████████████████████████' },
      { type: 'error', content: '  INTRUSION DETECTED — ALERTING AUTHORITIES' },
      { type: 'system', content: '  jk 😄 — nothing to hack here!' },
    ],
    clear: [],
  };

  if (command === 'github') {
    window.open('https://github.com/harshitdave', '_blank');
  }
  if (command === 'resume') {
    const a = document.createElement('a');
    a.href = '/resume.pdf';
    a.download = 'Harshit_Dave_Resume.pdf';
    a.click();
  }

  if (command in outputs) {
    return outputs[command];
  }

  if (command === '') return [];

  return [
    { type: 'error', content: `  Command not found: '${cmd}'. Type 'help' for commands.` },
  ];
}

export default function Terminal() {
  const { terminalOpen, toggleTerminal } = useUniverse();
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'system', content: 'HARSHITVERSE TERMINAL v1.0' },
    { type: 'system', content: 'Type "help" for available commands.' },
    { type: 'output', content: '' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    if (terminalOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [terminalOpen]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && input !== '') return;

    const cmd = input.trim();
    const newLines: TerminalLine[] = [
      { type: 'input', content: cmd },
    ];

    if (cmd.toLowerCase() === 'clear') {
      setLines([{ type: 'system', content: 'HARSHITVERSE TERMINAL — cleared' }, { type: 'output', content: '' }]);
    } else {
      const output = getCommandOutput(cmd);
      setLines((prev) => [...prev, ...newLines, ...output]);
    }

    if (cmd) {
      setHistory((prev) => [cmd, ...prev.slice(0, 49)]);
    }
    setInput('');
    setHistoryIndex(-1);
  }, [input]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      const idx = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(idx);
      setInput(history[idx] ?? '');
    } else if (e.key === 'ArrowDown') {
      const idx = Math.max(historyIndex - 1, -1);
      setHistoryIndex(idx);
      setInput(idx === -1 ? '' : history[idx]);
    }
  }, [history, historyIndex]);

  const lineColor = (type: TerminalLine['type']) => {
    switch (type) {
      case 'input': return '#00f5ff';
      case 'system': return '#ffd700';
      case 'error': return '#ff006e';
      default: return 'rgba(255,255,255,0.75)';
    }
  };

  return (
    <AnimatePresence>
      {terminalOpen && (
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-16 left-6 z-50 w-[520px]"
          style={{ maxHeight: '60vh' }}
        >
          <div className="holo-panel overflow-hidden" style={{ maxHeight: '60vh' }}>
            {/* Title bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: 'rgba(0,245,255,0.1)' }}>
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#ff006e' }} />
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#ffd700' }} />
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#00ff88' }} />
                </div>
                <span className="font-mono text-xs tracking-widest ml-2" style={{ color: '#00f5ff' }}>
                  TERMINAL
                </span>
              </div>
              <button onClick={toggleTerminal} className="font-mono text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>✕</button>
            </div>

            {/* Output */}
            <div className="scrollable px-4 py-3 font-mono text-xs" style={{ maxHeight: 'calc(60vh - 100px)', lineHeight: 1.7 }}>
              {lines.map((line, i) => (
                <div
                  key={i}
                  className="terminal-line"
                  style={{ color: lineColor(line.type) }}
                >
                  {line.type === 'input' && (
                    <span style={{ color: '#00ff88' }}>harshit@universe:~$ </span>
                  )}
                  {line.content}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 px-4 py-2 border-t" style={{ borderColor: 'rgba(0,245,255,0.1)' }}>
              <span className="font-mono text-xs" style={{ color: '#00ff88' }}>harshit@universe:~$</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent outline-none font-mono text-xs"
                style={{ color: '#00f5ff', caretColor: '#00f5ff' }}
                autoComplete="off"
                spellCheck={false}
              />
              <span
                className="w-2 h-4 inline-block"
                style={{ background: '#00f5ff', animation: 'blink-cursor 1s infinite' }}
              />
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
