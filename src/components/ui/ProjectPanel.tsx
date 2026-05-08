'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUniverse } from '@/store/universe';
import { projects } from '@/data/projects';

function CodeStreamBg({ color }: { color: string }) {
  const lines = Array.from({ length: 20 }, (_, i) => ({
    code: ['const fix = await agent.debug()', 'if (error) retry(patch)', 'ast.traverse(node => repair())', 'await llm.generate(context)', 'patch.validate(syntax)', 'git.apply(diff)', 'tests.run(suite)', 'assert(output === expected)'][i % 8],
    delay: i * 0.3,
    x: Math.random() * 100,
    duration: 3 + Math.random() * 4,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden opacity-15">
      {lines.map((line, i) => (
        <motion.div
          key={i}
          className="absolute font-mono text-xs whitespace-nowrap"
          style={{ color, left: `${line.x}%`, top: '-20px' }}
          animate={{ y: ['0px', '120%'] }}
          transition={{ duration: line.duration, delay: line.delay, repeat: Infinity, ease: 'linear' }}
        >
          {line.code}
        </motion.div>
      ))}
    </div>
  );
}

function WaveformBg({ color }: { color: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-20">
      <svg width="100%" height="100%" viewBox="0 0 800 200">
        {Array.from({ length: 60 }, (_, i) => (
          <motion.rect
            key={i}
            x={i * 13 + 5}
            y={100}
            width={8}
            height={10}
            fill={color}
            animate={{ height: [10, Math.random() * 120 + 10, 10], y: [100, 100 - Math.random() * 60, 100] }}
            transition={{ duration: 0.8 + Math.random() * 0.4, repeat: Infinity, delay: i * 0.03 }}
          />
        ))}
      </svg>
    </div>
  );
}

function ScannerBg({ color }: { color: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden opacity-20">
      {/* Grid */}
      <svg width="100%" height="100%" className="absolute inset-0">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke={color} strokeWidth="0.5" opacity="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      {/* Scanner line */}
      <motion.div
        className="absolute left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)`, boxShadow: `0 0 20px ${color}` }}
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

function PulseBg({ color }: { color: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-15">
      {[1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{ borderColor: color, width: i * 80, height: i * 80 }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0.2, 0.8] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}
    </div>
  );
}

function GraphBg({ color }: { color: string }) {
  const nodes = Array.from({ length: 12 }, () => ({ x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 }));
  return (
    <div className="absolute inset-0 opacity-15">
      <svg width="100%" height="100%" viewBox="0 0 100 100">
        {nodes.map((n, i) =>
          nodes.slice(i + 1, i + 3).map((n2, j) => (
            <motion.line
              key={`${i}-${j}`}
              x1={n.x} y1={n.y} x2={n2.x} y2={n2.y}
              stroke={color} strokeWidth="0.3"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2 + Math.random(), repeat: Infinity, delay: Math.random() * 2 }}
            />
          ))
        )}
        {nodes.map((n, i) => (
          <motion.circle
            key={i}
            cx={n.x} cy={n.y} r="1.5"
            fill={color}
            animate={{ r: [1.5, 2.5, 1.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </svg>
    </div>
  );
}

function HashBg({ color }: { color: string }) {
  const chars = '0123456789ABCDEF';
  const hashes = Array.from({ length: 6 }, () =>
    Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  );
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 px-6 opacity-10">
      {hashes.map((hash, i) => (
        <motion.div
          key={i}
          className="font-mono text-xs tracking-widest"
          style={{ color }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
        >
          {hash}
        </motion.div>
      ))}
    </div>
  );
}

const BG_MAP = {
  'code-stream': CodeStreamBg,
  'waveform': WaveformBg,
  'scanner': ScannerBg,
  'pulse': PulseBg,
  'graph': GraphBg,
  'hash': HashBg,
};

export default function ProjectPanel() {
  const { activeProjectId, setActiveProject } = useUniverse();
  const project = projects.find((p) => p.id === activeProjectId);

  if (!project) return null;

  const BgComponent = BG_MAP[project.visualType];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(0,0,8,0.7)', backdropFilter: 'blur(10px)' }}
          onClick={() => setActiveProject(null)}
        >
          <motion.div
            className="holo-panel w-full max-w-3xl overflow-hidden scrollable"
            style={{ maxHeight: '85vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated background */}
            <div className="relative" style={{ minHeight: 180 }}>
              <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${project.color}08, ${project.accentColor}05)` }} />
              <BgComponent color={project.color} />
              
              {/* Header content */}
              <div className="relative z-10 p-8">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{project.icon}</span>
                      <div>
                        <div className="font-mono text-xs tracking-widest mb-1" style={{ color: project.color }}>
                          {project.category} · {project.year}
                        </div>
                        <h1 className="font-orbitron text-3xl font-bold" style={{ color: '#fff' }}>
                          {project.title}
                        </h1>
                      </div>
                    </div>
                    <p className="font-orbitron text-sm tracking-widest" style={{ color: project.color }}>
                      {project.subtitle}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => setActiveProject(null)}
                    className="text-white/40 hover:text-white font-mono text-xl transition-colors"
                    style={{ lineHeight: 1 }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-8 pt-0 space-y-6">
              {/* Description */}
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
                {project.longDescription}
              </p>

              {/* Features */}
              <div>
                <div className="font-mono text-xs tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  KEY FEATURES
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {project.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-2 text-sm"
                      style={{ color: 'rgba(255,255,255,0.7)' }}
                    >
                      <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: project.color }} />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech stack */}
              <div>
                <div className="font-mono text-xs tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  TECH STACK
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <motion.span
                      key={t}
                      className="tech-chip"
                      style={{
                        background: `${project.color}10`,
                        border: `1px solid ${project.color}30`,
                        color: project.color,
                      }}
                      whileHover={{ scale: 1.05, borderColor: project.color }}
                    >
                      {t}
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="flex gap-4 pt-2">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cyber flex-1 justify-center text-xs"
                  style={{ borderColor: `${project.color}50`, color: project.color }}
                >
                  🐙 VIEW CODE
                </a>
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cyber flex-1 justify-center text-xs"
                  style={{ borderColor: `${project.accentColor}50`, color: project.accentColor }}
                >
                  ⚡ LIVE DEMO
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
