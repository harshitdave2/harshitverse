'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useUniverse } from '@/store/universe';
import { projects } from '@/data/projects';
import { skills, skillCategories } from '@/data/skills';
import { profile } from '@/data/profile';

function ProjectsView() {
  const { setActiveProject } = useUniverse();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="font-orbitron text-2xl font-bold text-glow-purple mb-1">PROJECT PLANET</div>
        <div className="font-mono text-xs tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
          SELECT A PROJECT TO EXPLORE
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((project, i) => (
          <motion.button
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            onClick={() => setActiveProject(project.id)}
            className="text-left p-4 rounded-xl border transition-all group relative overflow-hidden"
            style={{
              background: `${project.color}05`,
              borderColor: `${project.color}20`,
            }}
            whileHover={{ scale: 1.02, borderColor: project.color }}
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: `linear-gradient(135deg, ${project.color}08, transparent)` }} />
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{project.icon}</span>
                  <div>
                    <div className="font-orbitron text-sm font-bold" style={{ color: '#fff' }}>{project.title}</div>
                    <div className="font-mono text-xs" style={{ color: project.color }}>{project.category}</div>
                  </div>
                </div>
                <span className="font-mono text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>{project.year}</span>
              </div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {project.description}
              </p>
              <div className="flex flex-wrap gap-1">
                {project.tech.slice(0, 3).map((t) => (
                  <span key={t} className="tech-chip" style={{ background: `${project.color}10`, border: `1px solid ${project.color}25`, color: project.color }}>
                    {t}
                  </span>
                ))}
                {project.tech.length > 3 && (
                  <span className="tech-chip" style={{ color: 'rgba(255,255,255,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    +{project.tech.length - 3}
                  </span>
                )}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function SkillsView() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="font-orbitron text-2xl font-bold text-glow-cyan mb-1">SKILL NEBULA</div>
        <div className="font-mono text-xs tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
          NEURAL CAPABILITY MATRIX
        </div>
      </div>
      {skillCategories.map((cat, ci) => (
        <div key={cat.name}>
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px flex-1" style={{ background: `${cat.color}30` }} />
            <span className="font-mono text-xs tracking-widest" style={{ color: cat.color }}>{cat.name}</span>
            <div className="h-px flex-1" style={{ background: `${cat.color}30` }} />
          </div>
          <div className="space-y-2">
            {skills.filter((s) => s.category === cat.name).map((skill, i) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: ci * 0.1 + i * 0.04 }}
                className="flex items-center gap-3"
              >
                <div className="w-28 font-mono text-xs text-right" style={{ color: 'rgba(255,255,255,0.7)' }}>{skill.name}</div>
                <div className="flex-1 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${skill.color}, ${skill.color}88)`, boxShadow: `0 0 8px ${skill.color}60` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.level}%` }}
                    transition={{ delay: ci * 0.1 + i * 0.04 + 0.3, duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <div className="font-mono text-xs w-10 text-right" style={{ color: skill.color }}>{skill.level}%</div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ResearchView() {
  const items = [
    { icon: '📄', title: 'Autonomous AI Debugging Systems', desc: 'Research into LLM-driven code repair pipelines with Observe-Plan-Act-Reflect cycles', tag: 'In Progress' },
    { icon: '🧠', title: 'RAG Architecture Optimization', desc: 'Improving retrieval precision in medical knowledge bases using hybrid sparse-dense search', tag: 'Research' },
    { icon: '👁️', title: 'AI Image Provenance', desc: 'Cryptographic watermarking and forensic detection of AI-generated visual content', tag: 'Active' },
    { icon: '🎙️', title: 'Local LLM Desktop Integration', desc: 'Zero-latency AI assistants using quantized models for real-time desktop automation', tag: 'Building' },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="font-orbitron text-2xl font-bold mb-1" style={{ color: '#0066ff', textShadow: '0 0 20px rgba(0,102,255,0.8)' }}>
          RESEARCH STATION
        </div>
        <div className="font-mono text-xs tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
          ACTIVE RESEARCH TRANSMISSIONS
        </div>
      </div>
      <div className="space-y-4">
        {items.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-xl border"
            style={{ background: 'rgba(0,102,255,0.04)', borderColor: 'rgba(0,102,255,0.15)' }}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-orbitron text-sm font-bold" style={{ color: '#fff' }}>{item.title}</span>
                  <span className="tech-chip text-xs" style={{ background: 'rgba(0,102,255,0.15)', border: '1px solid rgba(0,102,255,0.3)', color: '#0066ff' }}>
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>{item.desc}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ContactView() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="font-orbitron text-2xl font-bold text-glow-pink mb-1">CONTACT GATEWAY</div>
        <div className="font-mono text-xs tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
          ESTABLISH CONNECTION
        </div>
      </div>

      {/* Social links */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'GITHUB', href: profile.github, icon: '🐙', color: '#fff' },
          { label: 'LINKEDIN', href: profile.linkedin, icon: '💼', color: '#0066ff' },
          { label: 'EMAIL', href: `mailto:${profile.email}`, icon: '📧', color: '#ff006e' },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-cyber flex-col gap-1 py-3 text-center"
            style={{ borderColor: `${link.color}30`, color: link.color }}
          >
            <span className="text-xl">{link.icon}</span>
            <span className="text-xs">{link.label}</span>
          </a>
        ))}
      </div>

      {/* Contact form */}
      {!sent ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="font-mono text-xs tracking-widest mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
            TRANSMIT MESSAGE
          </div>
          {[
            { name: 'name', placeholder: 'Your name', type: 'text' },
            { name: 'email', placeholder: 'your@email.com', type: 'email' },
          ].map((field) => (
            <input
              key={field.name}
              type={field.type}
              placeholder={field.placeholder}
              value={form[field.name as keyof typeof form]}
              onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
              required
              className="w-full px-4 py-2.5 rounded-lg font-mono text-xs outline-none transition-all"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,0,110,0.2)', color: '#fff', caretColor: '#ff006e' }}
            />
          ))}
          <textarea
            placeholder="Your message..."
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            required
            rows={4}
            className="w-full px-4 py-2.5 rounded-lg font-mono text-xs outline-none resize-none transition-all"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,0,110,0.2)', color: '#fff', caretColor: '#ff006e' }}
          />
          <button type="submit" className="w-full btn-cyber justify-center" style={{ borderColor: 'rgba(255,0,110,0.4)', color: '#ff006e' }}>
            TRANSMIT SIGNAL ↗
          </button>
        </form>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8 space-y-3"
        >
          <div className="text-4xl">📡</div>
          <div className="font-orbitron text-lg text-glow-pink">SIGNAL TRANSMITTED</div>
          <div className="font-mono text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Message received. Harshit will respond shortly.
          </div>
        </motion.div>
      )}
    </div>
  );
}

const VIEWS: Record<string, React.ComponentType> = {
  project: ProjectsView,
  skill: SkillsView,
  research: ResearchView,
  terminal: () => null,
  contact: ContactView,
};

export default function NavPanel() {
  const { activePlanet, setActivePlanet, setPhase } = useUniverse();

  if (!activePlanet || activePlanet === 'terminal') return null;

  const ViewComponent = VIEWS[activePlanet];
  if (!ViewComponent) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={activePlanet}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-16 right-6 bottom-16 z-40 w-[480px] overflow-hidden"
      >
        <div className="holo-panel h-full flex flex-col">
          {/* Back button */}
          <div className="flex items-center justify-between px-6 py-3 border-b" style={{ borderColor: 'rgba(0,245,255,0.1)' }}>
            <button
              onClick={() => { setActivePlanet(null); setPhase('galaxy'); }}
              className="font-mono text-xs flex items-center gap-2 transition-colors"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              ← RETURN TO GALAXY
            </button>
            <div className="w-2 h-2 rounded-full animate-pulse-glow" style={{ background: '#00f5ff' }} />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto scrollable p-6">
            <ViewComponent />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
