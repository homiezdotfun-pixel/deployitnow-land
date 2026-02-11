"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

const TYPEWRITER_WORDS = [
  "Orchestrated.",
  "Optimized.",
  "Deployed.",
];

const SCAN_LINES = [
  { text: "Scanning repository...", delay: 0 },
  { text: "package.json detected → Next.js 15", delay: 800 },
  { text: "Analyzing bundle → 847KB gzipped", delay: 1600 },
  { text: "Checking latency → Tokyo 12ms, Frankfurt 18ms", delay: 2400 },
  { text: "Cost analysis → CF Workers 80% cheaper than Vercel", delay: 3200 },
  { text: "Deploying to optimal targets...", delay: 4000 },
  { text: "✓ Frontend → Cloudflare Pages (0ms cold start)", delay: 4800 },
  { text: "✓ API → Railway (auto-scaled)", delay: 5400 },
  { text: "✓ Database → Neon (secrets injected)", delay: 5800 },
];

export default function Hero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [scanComplete, setScanComplete] = useState(false);

  // Typewriter effect
  useEffect(() => {
    const word = TYPEWRITER_WORDS[wordIndex];
    const speed = isDeleting ? 40 : 80;

    if (!isDeleting && displayText === word) {
      const timeout = setTimeout(() => setIsDeleting(true), 2000);
      return () => clearTimeout(timeout);
    }

    if (isDeleting && displayText === "") {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % TYPEWRITER_WORDS.length);
      return;
    }

    const timeout = setTimeout(() => {
      setDisplayText(
        isDeleting ? word.slice(0, displayText.length - 1) : word.slice(0, displayText.length + 1)
      );
    }, speed);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, wordIndex]);

  // Terminal scan animation
  useEffect(() => {
    SCAN_LINES.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(i + 1);
        if (i === SCAN_LINES.length - 1) {
          setTimeout(() => setScanComplete(true), 600);
        }
      }, line.delay);
    });
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 pt-20 sm:pt-24 pb-12 sm:pb-16">
      <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        {/* Left: Copy */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-white/60 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Now in Public Beta
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]">
            The Cloud,
            <br />
            Autonomously{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              {displayText}
            </span>
            <span className="typewriter-cursor text-indigo-400">|</span>
          </h1>

          <p className="mt-4 sm:mt-6 text-base sm:text-lg text-white/50 leading-relaxed max-w-lg">
            deployit.now scans your repository, calculates global latency, and
            deploys to the fastest, cheapest target — instantly. Vercel speed,
            Railway power, Cloudflare prices.
          </p>

          <div className="mt-8 sm:mt-10 flex items-center gap-4">
            <button className="cta-button cta-pulse group px-5 sm:px-8 py-3.5 sm:py-4 rounded-xl text-xs sm:text-sm font-medium text-white transition-transform hover:scale-105 cursor-pointer">
              <span className="flex items-center gap-2">
                Optimize My Stack — $19.99/mo
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 hidden sm:block" />
              </span>
            </button>
          </div>

          <p className="mt-4 text-xs text-white/30">
            No credit card required. Cancel anytime.
          </p>
        </motion.div>

        {/* Right: Animated Terminal */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="relative"
        >
          <div className="glass-card p-1 shadow-2xl shadow-indigo-500/5">
            {/* Terminal chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-white/10" />
                <div className="w-3 h-3 rounded-full bg-white/10" />
                <div className="w-3 h-3 rounded-full bg-white/10" />
              </div>
              <span className="text-xs text-white/30 font-mono ml-2">
                deployit.now — scan
              </span>
            </div>

            {/* Terminal body */}
            <div className="p-3 sm:p-5 font-mono text-xs sm:text-sm space-y-1.5 min-h-[280px] sm:min-h-[320px] overflow-x-auto">
              {SCAN_LINES.slice(0, visibleLines).map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex items-start gap-2 ${
                    line.text.startsWith("✓")
                      ? "text-emerald-400"
                      : "text-white/60"
                  }`}
                >
                  {line.text.startsWith("✓") ? (
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  ) : (
                    <span className="text-white/20 select-none">$</span>
                  )}
                  <span>{line.text.replace("✓ ", "")}</span>
                </motion.div>
              ))}

              {visibleLines > 0 && visibleLines < SCAN_LINES.length && (
                <div className="flex items-center gap-2 text-white/30">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
              )}

              {scanComplete && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="mt-4 pt-4 border-t border-white/5"
                >
                  <div className="flex items-center gap-2 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Deployment complete — 3 targets optimized
                  </div>
                  <div className="text-white/30 text-xs mt-1">
                    Saved $14.80/mo vs single-provider deployment
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Glow behind terminal */}
          <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-violet-500/5 to-transparent rounded-3xl blur-3xl -z-10" />
        </motion.div>
      </div>
    </section>
  );
}
