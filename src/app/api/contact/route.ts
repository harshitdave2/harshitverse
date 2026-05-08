import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Log to console (replace with Resend/EmailJS/etc. in production)
    console.log('[Contact Form]', { name, email, message, timestamp: new Date().toISOString() });

    // TODO: Integrate Resend or EmailJS here when ready:
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({ from: ..., to: ..., subject: ..., html: ... });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[Contact API]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
