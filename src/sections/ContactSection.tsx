'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '@/data/profile';

export default function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus]     = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo('.contact-header',
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', toggleActions: 'play none none reverse' }
        }
      );
      gsap.fromTo('.contact-form',
        { opacity: 0, x: 40 },
        {
          opacity: 1, x: 0, duration: 0.9, ease: 'power3.out', delay: 0.2,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', toggleActions: 'play none none reverse' }
        }
      );
      gsap.fromTo('.portal-ring',
        { scale: 0, opacity: 0 },
        {
          scale: 1, opacity: 1, duration: 1.2, ease: 'back.out(1.2)',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', toggleActions: 'play none none reverse' }
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setStatus('sent');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
    setTimeout(() => setStatus('idle'), 4000);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(0,200,255,0.04)',
    border: '1px solid rgba(0,200,255,0.15)',
    borderRadius: '2px',
    padding: '0.85rem 1rem',
    color: 'var(--stellar-white)',
    fontSize: '0.88rem',
    fontFamily: "'Inter',sans-serif",
    outline: 'none',
    transition: 'border-color 0.3s',
  };

  return (
    <section
      ref={sectionRef}
      id="section-contact"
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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6vw', alignItems: 'center' }}>
        {/* Left — Info + Portal */}
        <div>
          <div className="contact-header">
            <div className="text-label" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '32px', height: '1px', background: 'var(--ember-red)' }} />
              CONTACT PORTAL — OPEN
            </div>
            <h2 className="text-section-title" style={{ marginBottom: '2rem' }}>
              Let's<br />
              <span className="text-glow-cyan">Connect.</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.75, marginBottom: '2.5rem' }}>
              Available for internships, projects, collaborations, and conversations about AI.
            </p>

            {/* Coordinates */}
            <div className="text-data" style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 2 }}>
              <div>◎ {profile.location}</div>
              <div>⚡ {profile.email}</div>
            </div>

            {/* Social links */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { label: 'GitHub', url: profile.github },
                { label: 'LinkedIn', url: profile.linkedin },
                { label: 'Twitter', url: profile.twitter },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                  style={{ textDecoration: 'none', fontSize: '0.72rem' }}
                >
                  {s.label} ↗
                </a>
              ))}
            </div>
          </div>

          {/* Portal ring visual */}
          <div className="portal-ring" style={{ marginTop: '3rem', display: 'flex', justifyContent: 'flex-start' }}>
            <svg viewBox="0 0 120 120" width="120" height="120" style={{ overflow: 'visible' }}>
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
              <circle cx="60" cy="60" r="40" fill="none" stroke="rgba(0,200,255,0.2)" strokeWidth="1.5">
                <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="8s" repeatCount="indefinite" />
              </circle>
              <circle cx="60" cy="60" r="28" fill="none" stroke="rgba(123,47,190,0.3)" strokeWidth="1">
                <animateTransform attributeName="transform" type="rotate" from="360 60 60" to="0 60 60" dur="5s" repeatCount="indefinite" />
              </circle>
              <circle cx="60" cy="60" r="12" fill="none" stroke="rgba(0,200,255,0.5)" strokeWidth="1.5">
                <animate attributeName="r" values="10;14;10" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle cx="60" cy="60" r="4" fill="#00C8FF" opacity="0.8">
                <animate attributeName="opacity" values="0.4;1;0.4" dur="1.5s" repeatCount="indefinite" />
              </circle>
              {/* Orbiting dot on outer ring */}
              <circle cx="60" cy="10" r="3" fill="#00C8FF">
                <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="8s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
        </div>

        {/* Right — Contact form */}
        <form
          className="contact-form holo-panel"
          onSubmit={handleSubmit}
          style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
        >
          <div className="text-label" style={{ marginBottom: '0.5rem' }}>TRANSMISSION FORM</div>

          <div>
            <label className="text-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Name</label>
            <input
              required
              style={inputStyle}
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              placeholder="Your name"
              onFocus={(e) => (e.target.style.borderColor = 'rgba(0,200,255,0.45)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(0,200,255,0.15)')}
            />
          </div>

          <div>
            <label className="text-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
            <input
              required
              type="email"
              style={inputStyle}
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              placeholder="your@email.com"
              onFocus={(e) => (e.target.style.borderColor = 'rgba(0,200,255,0.45)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(0,200,255,0.15)')}
            />
          </div>

          <div>
            <label className="text-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Message</label>
            <textarea
              required
              rows={5}
              style={{ ...inputStyle, resize: 'vertical', minHeight: '120px' }}
              value={formData.message}
              onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
              placeholder="What's on your mind?"
              onFocus={(e) => (e.target.style.borderColor = 'rgba(0,200,255,0.45)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(0,200,255,0.15)')}
            />
          </div>

          <button
            type="submit"
            disabled={status === 'sending'}
            className="btn-cinematic"
            style={{ width: '100%', justifyContent: 'center', opacity: status === 'sending' ? 0.7 : 1 }}
          >
            {status === 'idle' && 'Transmit Signal'}
            {status === 'sending' && '▶ Transmitting...'}
            {status === 'sent' && '✓ Message Received'}
            {status === 'error' && '✕ Transmission Failed'}
          </button>
        </form>
      </div>
    </section>
  );
}
