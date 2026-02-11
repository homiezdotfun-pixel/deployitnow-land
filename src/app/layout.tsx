import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "deployit.now — The Cloud, Autonomously Orchestrated",
  description:
    "The smart orchestrator that analyzes your repo and deploys to the fastest, cheapest cloud automatically.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="antialiased">
        <div className="mesh-gradient" />
        <div className="grain" />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
