'use client';

import { useEffect, useRef, useState } from 'react';
import { useUniverse } from '@/store/universe';

const LOADING_STEPS = [
  { text: 'INITIALIZING HARSHITVERSE...', delay: 0 },
  { text: 'LOADING AI CORE...', delay: 800 },
  { text: 'CALIBRATING NEURAL NETWORK...', delay: 1500 },
  { text: 'MAPPING GALAXY COORDINATES...', delay: 2200 },
  { text: 'SYNCHRONIZING QUANTUM STATE...', delay: 2900 },
  { text: 'DEPLOYING INTELLIGENCE MATRIX...', delay: 3600 },
  { text: 'WELCOME, EXPLORER', delay: 4400 },
];

export default function LoadingSequence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setPhase = useUniverse((s) => s.setPhase);
  const setLoadingProgress = useUniverse((s) => s.setLoadingProgress);
  const [lines, setLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  // Canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars: { x: number; y: number; r: number; opacity: number; speed: number }[] = [];
    const neuralLines: { x1: number; y1: number; x2: number; y2: number; progress: number; speed: number; color: string }[] = [];
    const particles: { x: number; y: number; vx: number; vy: number; r: number; opacity: number }[] = [];

    // Create stars
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5,
        opacity: 0,
        speed: Math.random() * 0.02 + 0.005,
      });
    }

    // Create neural lines from center
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const length = 150 + Math.random() * 200;
      neuralLines.push({
        x1: cx,
        y1: cy,
        x2: cx + Math.cos(angle) * length,
        y2: cy + Math.sin(angle) * length,
        progress: 0,
        speed: Math.random() * 0.008 + 0.003,
        color: i % 3 === 0 ? '#00f5ff' : i % 3 === 1 ? '#8b00ff' : '#0066ff',
      });
    }

    // Core particles
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 30 + Math.random() * 80;
      particles.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.8 + 0.2,
      });
    }

    let frame = 0;
    let animId: number;

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 8, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Animate stars
      stars.forEach((star) => {
        star.opacity = Math.min(star.opacity + star.speed, 0.8);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();
      });

      // Animate neural lines
      if (frame > 60) {
        neuralLines.forEach((line) => {
          line.progress = Math.min(line.progress + line.speed, 1);
          const x2 = line.x1 + (line.x2 - line.x1) * line.progress;
          const y2 = line.y1 + (line.y2 - line.y1) * line.progress;

          ctx.beginPath();
          ctx.moveTo(line.x1, line.y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = line.color;
          ctx.globalAlpha = 0.4 * line.progress;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Node at end
          if (line.progress > 0.95) {
            ctx.beginPath();
            ctx.arc(line.x2, line.y2, 3, 0, Math.PI * 2);
            ctx.fillStyle = line.color;
            ctx.globalAlpha = 0.7;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        });
      }

      // AI Core glow
      const coreSize = 40 + Math.sin(frame * 0.04) * 5;
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 3);
      gradient.addColorStop(0, 'rgba(0, 245, 255, 0.9)');
      gradient.addColorStop(0.3, 'rgba(0, 102, 255, 0.4)');
      gradient.addColorStop(0.6, 'rgba(139, 0, 255, 0.15)');
      gradient.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize * 3, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core center
      ctx.beginPath();
      ctx.arc(cx, cy, coreSize, 0, Math.PI * 2);
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize);
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      coreGrad.addColorStop(0.4, 'rgba(0, 245, 255, 0.8)');
      coreGrad.addColorStop(1, 'rgba(0, 102, 255, 0.2)');
      ctx.fillStyle = coreGrad;
      ctx.fill();

      // Orbiting ring
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 25, frame * 0.01, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        const dx = p.x - cx, dy = p.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 120 || dist < 20) {
          const angle = Math.random() * Math.PI * 2;
          const d = 30 + Math.random() * 70;
          p.x = cx + Math.cos(angle) * d;
          p.y = cy + Math.sin(angle) * d;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 245, 255, ${p.opacity * 0.8})`;
        ctx.fill();
      });

      frame++;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Text sequence
  useEffect(() => {
    LOADING_STEPS.forEach((step, i) => {
      setTimeout(() => {
        if (i < LOADING_STEPS.length - 1) {
          setLines((prev) => [...prev, step.text]);
          setProgress(Math.round(((i + 1) / (LOADING_STEPS.length - 1)) * 100));
          setLoadingProgress(Math.round(((i + 1) / (LOADING_STEPS.length - 1)) * 100));
        } else {
          setShowWelcome(true);
        }
      }, step.delay);
    });

    // Transition out
    setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setPhase('galaxy'), 800);
    }, 5600);
  }, [setPhase, setLoadingProgress]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 0.8s ease',
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Loading text */}
      <div className="relative z-10 w-full max-w-2xl px-8 mt-64">
        {/* Log lines */}
        <div className="space-y-1 mb-8">
          {lines.map((line, i) => (
            <div
              key={i}
              className="font-mono text-xs flex items-center gap-3"
              style={{ color: i === lines.length - 1 ? '#00f5ff' : 'rgba(255,255,255,0.4)', animation: 'terminal-appear 0.3s ease forwards' }}
            >
              <span style={{ color: '#00f5ff', opacity: 0.6 }}>[{String(i + 1).padStart(2, '0')}]</span>
              <span>{line}</span>
              {i === lines.length - 1 && (
                <span style={{ animation: 'blink-cursor 1s infinite', color: '#00f5ff' }}>█</span>
              )}
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="relative mb-6" style={{ opacity: showWelcome ? 0 : 1, transition: 'opacity 0.5s ease' }}>
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>SYSTEM INITIALIZATION</span>
            <span className="font-mono text-xs" style={{ color: '#00f5ff' }}>{progress}%</span>
          </div>
          <div className="w-full h-px bg-white/10 relative overflow-hidden rounded">
            <div className="loading-bar absolute left-0 top-0 h-full" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Welcome message */}
        {showWelcome && (
          <div className="text-center" style={{ animation: 'pulse-glow 2s ease-in-out infinite' }}>
            <div
              className="font-orbitron text-4xl font-bold mb-2 text-glow-cyan"
              style={{ letterSpacing: '0.25em' }}
            >
              WELCOME, EXPLORER
            </div>
            <div className="font-mono text-xs" style={{ color: 'rgba(0,245,255,0.5)', letterSpacing: '0.3em' }}>
              ENTERING THE HARSHITVERSE
            </div>
          </div>
        )}
      </div>

      {/* Corner decorations */}
      <div className="absolute top-6 left-6 hud-corner hud-corner-tl" style={{ borderColor: 'rgba(0,245,255,0.4)' }} />
      <div className="absolute top-6 right-6 hud-corner hud-corner-tr" style={{ borderColor: 'rgba(0,245,255,0.4)' }} />
      <div className="absolute bottom-6 left-6 hud-corner hud-corner-bl" style={{ borderColor: 'rgba(0,245,255,0.4)' }} />
      <div className="absolute bottom-6 right-6 hud-corner hud-corner-br" style={{ borderColor: 'rgba(0,245,255,0.4)' }} />

      {/* Top label */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 font-orbitron text-xs tracking-widest" style={{ color: 'rgba(0,245,255,0.5)' }}>
        HARSHITVERSE v1.0
      </div>
    </div>
  );
}
