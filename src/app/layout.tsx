import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HARSHITVERSE — AI/ML Universe | Harshit Dave",
  description: "An interactive 3D AI galaxy portfolio by Harshit Dave — AI/ML Engineering Student. Explore autonomous agents, computer vision, and neural systems in a cinematic space experience.",
  keywords: ["Harshit Dave", "AI/ML", "Portfolio", "Machine Learning", "Deep Learning", "React Three Fiber", "3D Portfolio"],
  authors: [{ name: "Harshit Dave" }],
  openGraph: {
    title: "HARSHITVERSE — AI/ML Universe",
    description: "An interactive 3D AI galaxy portfolio",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
