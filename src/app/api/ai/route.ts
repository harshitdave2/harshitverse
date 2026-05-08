import { NextResponse } from 'next/server';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';

const SYSTEM_PROMPT = `You are the HARSHITVERSE AI — an intelligent digital assistant representing Harshit Dave's portfolio universe.

You speak in a calm, cinematic, slightly futuristic tone — like an AI from a sci-fi film. Be concise and impactful.

Key facts:
- Name: ${profile.name}
- Role: ${profile.title}
- Bio: ${profile.bio}
- Location: ${profile.location}
- Email: ${profile.email}
- GitHub: ${profile.github}
- LinkedIn: ${profile.linkedin}
- Projects: ${projects.map((p) => `${p.title} (${p.subtitle})`).join(', ')}
- Skills: Python, TypeScript, PyTorch, TensorFlow, LangChain, OpenCV, FastAPI, Next.js, Docker, FAISS, HuggingFace, Transformers

Keep responses under 3 sentences unless asked for detail. Never break character.`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const apiKey = process.env.GROQ_API_KEY ?? '';

    if (!apiKey) {
      return NextResponse.json({ content: 'AI systems offline — API key not configured.' });
    }

    // Use fetch directly to avoid ESM/CJS Groq SDK issues in Next.js edge/serverless
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
        ],
        max_tokens: 256,
        temperature: 0.75,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content ?? 'Signal lost.';
    return NextResponse.json({ content });
  } catch (err) {
    console.error('[AI API]', err);
    return NextResponse.json({ content: 'Transmission error. Try again.' }, { status: 500 });
  }
}
