import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HARSHITVERSE — Cinematic AI Universe | Harshit Dave',
  description:
    'An immersive cinematic AI sci-fi experience by Harshit Dave — AI/ML Engineering Student. Explore autonomous agents, computer vision, and neural systems through a premium interactive journey.',
  keywords: ['Harshit Dave', 'AI/ML', 'Portfolio', 'Machine Learning', 'Deep Learning', 'React Three Fiber', '3D Portfolio', 'AI Engineer'],
  authors: [{ name: 'Harshit Dave' }],
  openGraph: {
    title: 'HARSHITVERSE — Cinematic AI Universe',
    description: 'A cinematic AI sci-fi experience by Harshit Dave',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
