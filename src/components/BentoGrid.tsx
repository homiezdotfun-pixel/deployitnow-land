"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import {
  Globe,
  DollarSign,
  KeyRound,
  Zap,
} from "lucide-react";

const NODES = [
  { city: "New York", x: "22%", y: "35%", ping: "8ms", delay: 0 },
  { city: "London", x: "48%", y: "28%", ping: "11ms", delay: 0.3 },
  { city: "Tokyo", x: "82%", y: "38%", ping: "12ms", delay: 0.6 },
  { city: "São Paulo", x: "30%", y: "68%", ping: "22ms", delay: 0.9 },
  { city: "Sydney", x: "85%", y: "72%", ping: "19ms", delay: 1.2 },
];

function LatencyMap() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="relative h-48 sm:h-56 lg:h-64 w-full overflow-hidden">
      {/* Grid lines */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {inView && NODES.slice(1).map((node, i) => (
          <motion.line
            key={i}
            x1={NODES[0].x} y1={NODES[0].y}
            x2={node.x} y2={node.y}
            stroke="rgba(99, 102, 241, 0.15)"
            strokeWidth="0.3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, delay: node.delay }}
          />
        ))}
      </svg>

      {/* Nodes */}
      {NODES.map((node, i) => (
        <motion.div
          key={i}
          className="absolute flex flex-col items-center"
          style={{ left: node.x, top: node.y, transform: "translate(-50%, -50%)" }}
          initial={{ opacity: 0, scale: 0 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.5, delay: node.delay + 0.2 }}
        >
          <div className="relative">
            <div className="w-3 h-3 rounded-full bg-indigo-400 shadow-lg shadow-indigo-500/50" />
            <div className="absolute inset-0 w-3 h-3 rounded-full bg-indigo-400 animate-ping opacity-30" />
          </div>
          <div className="mt-1.5 text-[10px] text-white/50 whitespace-nowrap">{node.city}</div>
          <div className="text-[10px] text-indigo-400 font-mono">{node.ping}</div>
        </motion.div>
      ))}
    </div>
  );
}

function CostComparison() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [animatedSavings, setAnimatedSavings] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame: number;
    let start: number;
    const duration = 1500;
    const target = 73;
    const animate = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setAnimatedSavings(Math.round(progress * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [inView]);

  return (
    <div ref={ref} className="space-y-4">
      {/* Vercel bar */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-white/40">Vercel (locked-in)</span>
          <span className="text-white/60 font-mono">$20.00/mo</span>
        </div>
        <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-red-500/60 to-orange-500/60"
            initial={{ width: 0 }}
            animate={inView ? { width: "100%" } : {}}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Optimized bar */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-white/40">deployit.now (optimized)</span>
          <span className="text-emerald-400 font-mono">$5.40/mo</span>
        </div>
        <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500/60 to-teal-500/60"
            initial={{ width: 0 }}
            animate={inView ? { width: "27%" } : {}}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Savings badge */}
      <motion.div
        className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10"
        initial={{ opacity: 0, y: 10 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.8 }}
      >
        <Zap className="w-4 h-4 text-emerald-400" />
        <span className="text-sm text-emerald-400 font-medium">
          {animatedSavings}% saved monthly
        </span>
      </motion.div>

      <div className="text-[11px] text-white/20 text-center">
        Based on avg Next.js app with 100K monthly requests
      </div>
    </div>
  );
}

function SecretSync() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const steps = [
    { icon: "DB", label: "Railway Postgres", color: "from-violet-500 to-purple-600" },
    { icon: "$", label: "DATABASE_URL", color: "from-indigo-500 to-blue-600" },
    { icon: "CF", label: "Cloudflare Pages", color: "from-orange-500 to-amber-600" },
  ];

  return (
    <div ref={ref} className="flex items-center justify-center gap-3 sm:gap-4 py-6">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-3 sm:gap-4">
          <motion.div
            className="flex flex-col items-center gap-1.5"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.3, duration: 0.5 }}
          >
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white text-[10px] sm:text-xs font-bold shadow-lg shrink-0`}
            >
              {step.icon}
            </div>
            <span className="text-[9px] sm:text-[10px] text-white/40 text-center leading-tight max-w-[60px] sm:max-w-[72px]">
              {step.label}
            </span>
          </motion.div>

          {i < steps.length - 1 && (
            <motion.div
              className="flex items-center -mt-4"
              initial={{ opacity: 0, scaleX: 0 }}
              animate={inView ? { opacity: 1, scaleX: 1 } : {}}
              transition={{ delay: i * 0.3 + 0.2, duration: 0.4 }}
            >
              <div className="w-4 sm:w-8 h-px bg-gradient-to-r from-white/20 to-white/5" />
              <div className="w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[5px] border-l-white/20" />
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function BentoGrid() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative px-4 sm:px-6 py-20 sm:py-32" id="features">
      <div className="max-w-6xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Intelligence at every layer
          </h2>
          <p className="mt-4 text-white/40 max-w-md mx-auto">
            Three autonomous systems working together to optimize your entire
            deployment pipeline.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Latency Map */}
          <motion.div
            className="glass-card p-5 sm:p-6 transition-all duration-300 sm:col-span-2 lg:col-span-1"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-500/10">
                <Globe className="w-4 h-4 text-indigo-400" />
              </div>
              <h3 className="text-sm font-medium">Latency-Aware Routing</h3>
            </div>
            <p className="text-xs text-white/30 mb-4">
              Automatically route traffic to the closest edge node for 0ms cold
              starts.
            </p>
            <LatencyMap />
          </motion.div>

          {/* Card 2: Cost Comparison */}
          <motion.div
            className="glass-card p-5 sm:p-6 transition-all duration-300"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <h3 className="text-sm font-medium">Zero Vercel Tax</h3>
            </div>
            <p className="text-xs text-white/30 mb-4">
              Route heavy compute to Railway and static assets to Cloudflare.
              Keep only what matters on Vercel.
            </p>
            <CostComparison />
          </motion.div>

          {/* Card 3: Secret Injection */}
          <motion.div
            className="glass-card p-5 sm:p-6 transition-all duration-300"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-violet-500/10">
                <KeyRound className="w-4 h-4 text-violet-400" />
              </div>
              <h3 className="text-sm font-medium">Auto Secret Injection</h3>
            </div>
            <p className="text-xs text-white/30 mb-4">
              Provision databases and auto-inject connection strings across all
              your deployments. Zero config.
            </p>
            <SecretSync />
            <div className="mt-2 p-3 rounded-lg bg-white/[0.02] border border-white/5 font-mono text-[10px] sm:text-xs text-white/30 overflow-hidden text-ellipsis">
              <span className="text-violet-400">DATABASE_URL</span>=
              <span className="text-white/15 break-all">postgresql://****@neon.tech/prod</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
