'use client';

import { useState, useRef } from 'react';
import { useUniverse } from '@/store/universe';

type Message = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
  'Tell me about AutoDev',
  'What are your core skills?',
  'What is HARSHITVERSE?',
  'How can I contact you?',
];

export default function AIAssistant() {
  const assistantOpen  = useUniverse((s) => s.assistantOpen);
  const toggleAssistant = useUniverse((s) => s.toggleAssistant);
  const [messages, setMessages]   = useState<Message[]>([
    { role: 'assistant', content: 'Hello. I am the HARSHITVERSE AI — trained on Harshit\'s universe. Ask me anything.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: 'user', content: text };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: 'assistant', content: data.content ?? 'Signal lost. Try again.' }]);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Transmission error. Check your connection.' }]);
    }
    setLoading(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  if (!assistantOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '2rem',
      right: '2rem',
      width: 'min(420px, calc(100vw - 2rem))',
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(5,5,18,0.96)',
      backdropFilter: 'blur(32px)',
      border: '1px solid rgba(0,200,255,0.2)',
      borderRadius: '4px',
      overflow: 'hidden',
      boxShadow: '0 0 60px rgba(0,200,255,0.08)',
      animation: 'float-gentle 6s ease-in-out infinite',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1rem 1.25rem',
        borderBottom: '1px solid rgba(0,200,255,0.1)',
        background: 'rgba(0,200,255,0.04)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%', background: 'var(--plasma-cyan)',
            boxShadow: '0 0 8px var(--plasma-cyan)',
            animation: 'pulse-ring 2s ease-in-out infinite',
          }} />
          <span className="font-display" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--stellar-white)' }}>
            HARSHIT AI
          </span>
          <span className="text-label" style={{ color: 'var(--plasma-cyan)' }}>ONLINE</span>
        </div>
        <button
          onClick={toggleAssistant}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1 }}
        >
          ✕
        </button>
      </div>

      {/* Messages */}
      <div className="scrollable" style={{ flex: 1, padding: '1rem 1.25rem', maxHeight: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '85%',
          }}>
            <div style={{
              padding: '0.65rem 0.9rem',
              borderRadius: '2px',
              fontSize: '0.84rem',
              lineHeight: 1.65,
              fontFamily: m.role === 'user' ? "'Inter',sans-serif" : "'Space Mono',monospace",
              background: m.role === 'user'
                ? 'rgba(0,200,255,0.1)'
                : 'rgba(255,255,255,0.04)',
              border: `1px solid ${m.role === 'user' ? 'rgba(0,200,255,0.2)' : 'rgba(255,255,255,0.07)'}`,
              color: m.role === 'user' ? 'var(--plasma-cyan)' : 'var(--text-primary)',
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start' }}>
            <div style={{ padding: '0.65rem 0.9rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '2px' }}>
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                ▶ Processing
                <span className="animate-blink">_</span>
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length < 2 && (
        <div style={{ padding: '0 1.25rem 0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              style={{
                background: 'rgba(0,200,255,0.05)',
                border: '1px solid rgba(0,200,255,0.15)',
                borderRadius: '2px',
                padding: '4px 10px',
                fontSize: '0.68rem',
                fontFamily: "'Space Mono',monospace",
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'color 0.2s, border-color 0.2s',
              }}
              onMouseEnter={(e) => { (e.currentTarget.style.color = 'var(--plasma-cyan)'); (e.currentTarget.style.borderColor = 'rgba(0,200,255,0.35)'); }}
              onMouseLeave={(e) => { (e.currentTarget.style.color = 'var(--text-secondary)'); (e.currentTarget.style.borderColor = 'rgba(0,200,255,0.15)'); }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        style={{
          display: 'flex', gap: '0.5rem', alignItems: 'center',
          padding: '0.85rem 1.25rem',
          borderTop: '1px solid rgba(0,200,255,0.1)',
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything..."
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: 'var(--stellar-white)', fontSize: '0.84rem', fontFamily: "'Inter',sans-serif",
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--plasma-cyan)', fontSize: '1rem',
            opacity: loading ? 0.4 : 1, transition: 'opacity 0.2s',
          }}
        >
          ↗
        </button>
      </form>
    </div>
  );
}
