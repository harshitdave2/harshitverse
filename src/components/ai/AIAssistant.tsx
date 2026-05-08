'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUniverse } from '@/store/universe';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SYSTEM_PROMPT = `You are HAL — the AI assistant embedded in HARSHITVERSE, the interactive 3D portfolio of Harshit Dave, an AI/ML Engineering Student. 

You know everything about Harshit:
- He is an AI/ML Engineering Student passionate about building intelligent systems
- Projects: AutoDev (autonomous debugging agent), Artino (live desktop AI assistant), Medical Chatbot (RAG system), Face Mask Detection (CNN, 98%+ accuracy), Movie Recommender (hybrid filtering), AI Image Traceability (cryptographic watermarking)
- Skills: Python, TensorFlow, PyTorch, LangChain, OpenAI API, FastAPI, React/Next.js, Docker, OpenCV, FAISS, HuggingFace
- Interests: LLMs, autonomous agents, computer vision, RAG systems
- Uses Groq API for blazing-fast AI inference

Keep responses concise, informative, and on-brand (futuristic, intelligent tone). Use occasional sci-fi/space metaphors. Don't make up specific details not listed above.`;

const QUICK_QUESTIONS = [
  'Tell me about AutoDev',
  'What are your top skills?',
  'Explain the Artino project',
  'How can I contact Harshit?',
];

const GROQ_API_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY ?? '';

async function* streamGroq(messages: Message[]): AsyncGenerator<string> {
  if (!GROQ_API_KEY) {
    // Mock response
    const mock = "I'm HAL, your guide through the HARSHITVERSE. It seems the AI core is operating in offline mode. But I can tell you: Harshit builds systems that think autonomously. Ask me anything about his projects or skills!";
    for (const char of mock) {
      yield char;
      await new Promise((r) => setTimeout(r, 20));
    }
    return;
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages,
      ],
      max_tokens: 300,
      stream: true,
    }),
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  if (!reader) return;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));
    for (const line of lines) {
      const data = line.slice(6);
      if (data === '[DONE]') return;
      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch {}
    }
  }
}

function WaveformIndicator({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-0.5" style={{ height: 20 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <motion.div
          key={i}
          className="w-0.5 rounded-full"
          style={{ background: '#8b00ff' }}
          animate={active ? {
            height: [4, 16 * Math.random() + 4, 4],
          } : { height: 4 }}
          transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }}
        />
      ))}
    </div>
  );
}

export default function AIAssistant() {
  const { assistantOpen, toggleAssistant } = useUniverse();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const send = async (text: string) => {
    if (!text.trim() || isThinking) return;
    const userMsg: Message = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);
    setStreamingText('');

    let fullText = '';
    for await (const chunk of streamGroq([...messages, userMsg])) {
      fullText += chunk;
      setStreamingText(fullText);
    }

    setMessages((prev) => [...prev, { role: 'assistant', content: fullText }]);
    setStreamingText('');
    setIsThinking(false);
  };

  return (
    <AnimatePresence>
      {assistantOpen && (
        <motion.div
          initial={{ opacity: 0, x: 60, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 40, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-16 right-6 z-50 w-[380px]"
          style={{ maxHeight: '65vh' }}
        >
          <div className="holo-panel overflow-hidden flex flex-col" style={{ maxHeight: '65vh' }}>
            {/* Header */}
            <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'rgba(139,0,255,0.2)' }}>
              <div className="flex items-center gap-3">
                {/* AI Avatar */}
                <motion.div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                  style={{ background: 'linear-gradient(135deg, #8b00ff, #0066ff)', boxShadow: '0 0 16px rgba(139,0,255,0.6)' }}
                  animate={{ boxShadow: isThinking
                    ? ['0 0 16px rgba(139,0,255,0.6)', '0 0 30px rgba(0,245,255,0.8)', '0 0 16px rgba(139,0,255,0.6)']
                    : '0 0 16px rgba(139,0,255,0.6)'
                  }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  🤖
                </motion.div>
                <div>
                  <div className="font-orbitron text-xs font-bold" style={{ color: '#8b00ff' }}>HAL — AI ASSISTANT</div>
                  <div className="flex items-center gap-1.5">
                    <WaveformIndicator active={isThinking} />
                    <span className="font-mono text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                      {isThinking ? 'PROCESSING...' : 'READY'}
                    </span>
                  </div>
                </div>
              </div>
              <button onClick={toggleAssistant} className="font-mono text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>✕</button>
            </div>

            {/* Messages */}
            <div className="scrollable flex-1 px-4 py-3 space-y-4 font-inter text-sm">
              {messages.length === 0 && !isThinking && (
                <div className="space-y-3">
                  <p style={{ color: 'rgba(255,255,255,0.5)' }} className="text-xs">
                    Hello, Explorer. I&apos;m HAL, your guide through the HARSHITVERSE. Ask me anything about Harshit, his projects, or his skills.
                  </p>
                  <div className="space-y-2">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        onClick={() => send(q)}
                        className="w-full text-left text-xs px-3 py-2 rounded border transition-all"
                        style={{
                          border: '1px solid rgba(139,0,255,0.2)',
                          color: 'rgba(255,255,255,0.6)',
                          background: 'rgba(139,0,255,0.05)',
                        }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] px-3 py-2 rounded-lg text-xs leading-relaxed"
                    style={msg.role === 'user'
                      ? { background: 'rgba(0,245,255,0.1)', border: '1px solid rgba(0,245,255,0.2)', color: '#00f5ff' }
                      : { background: 'rgba(139,0,255,0.08)', border: '1px solid rgba(139,0,255,0.2)', color: 'rgba(255,255,255,0.85)' }
                    }
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {/* Streaming text */}
              {streamingText && (
                <div className="flex justify-start">
                  <div
                    className="max-w-[85%] px-3 py-2 rounded-lg text-xs leading-relaxed"
                    style={{ background: 'rgba(139,0,255,0.08)', border: '1px solid rgba(139,0,255,0.2)', color: 'rgba(255,255,255,0.85)' }}
                  >
                    {streamingText}
                    <span style={{ animation: 'blink-cursor 1s infinite', marginLeft: 2 }}>▋</span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t" style={{ borderColor: 'rgba(139,0,255,0.2)' }}>
              <form
                onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about Harshit..."
                  className="flex-1 bg-transparent outline-none text-xs font-mono"
                  style={{ color: 'rgba(255,255,255,0.8)', caretColor: '#8b00ff' }}
                  disabled={isThinking}
                />
                <button
                  type="submit"
                  disabled={isThinking || !input.trim()}
                  className="btn-cyber text-xs px-3 py-1"
                  style={{ borderColor: 'rgba(139,0,255,0.4)', color: '#8b00ff' }}
                >
                  ↗
                </button>
              </form>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
