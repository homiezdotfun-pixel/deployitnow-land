"use client";

import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Globe, DollarSign, KeyRound, Zap } from "lucide-react";

/* ─── Latency-Aware Routing Card ──────────────────────────────── */

const NODES = [
  { city: "New York", x: 22, y: 32, ping: "8ms", delay: 0 },
  { city: "London", x: 47, y: 24, ping: "11ms", delay: 0.3 },
  { city: "Tokyo", x: 82, y: 34, ping: "12ms", delay: 0.6 },
  { city: "São Paulo", x: 28, y: 66, ping: "22ms", delay: 0.9 },
  { city: "Sydney", x: 84, y: 70, ping: "19ms", delay: 1.2 },
];

// Generate edges from node 0 to all others
const EDGES = NODES.slice(1).map((to, i) => ({
  x1: NODES[0].x,
  y1: NODES[0].y,
  x2: to.x,
  y2: to.y,
  delay: to.delay,
  id: `edge-${i}`,
}));

function FlowingEdge({ x1, y1, x2, y2, delay, id }: typeof EDGES[0]) {
  // Compute path length for proper dash sizing
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  // Trail is ~20% of the line length
  const trail = len * 0.2;
  const gap = len - trail;

  return (
    <g>
      {/* Dim base line (always visible between dots) */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke="rgba(99,102,241,0.06)"
        strokeWidth="0.3"
      />
      {/* Traveling light packet: a short bright dash moves from (x1,y1) to (x2,y2) */}
      <motion.line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={`url(#${id}-grad)`}
        strokeWidth="0.8"
        strokeLinecap="round"
        strokeDasharray={`${trail} ${gap}`}
        initial={{ strokeDashoffset: trail }}
        animate={{ strokeDashoffset: -(gap + trail) }}
        transition={{
          duration: 2.2,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
          repeatDelay: 0.6,
        }}
      />
      {/* Glow layer behind the packet */}
      <motion.line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={`url(#${id}-glow)`}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={`${trail} ${gap}`}
        initial={{ strokeDashoffset: trail }}
        animate={{ strokeDashoffset: -(gap + trail) }}
        transition={{
          duration: 2.2,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
          repeatDelay: 0.6,
        }}
        opacity={0.3}
      />
      <defs>
        <linearGradient id={`${id}-grad`} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
          <stop offset="0%" stopColor="rgba(99,102,241,0)" />
          <stop offset="30%" stopColor="rgba(129,120,246,0.8)" />
          <stop offset="100%" stopColor="rgba(99,102,241,0.9)" />
        </linearGradient>
        <linearGradient id={`${id}-glow`} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
          <stop offset="0%" stopColor="rgba(99,102,241,0)" />
          <stop offset="40%" stopColor="rgba(129,120,246,0.3)" />
          <stop offset="100%" stopColor="rgba(99,102,241,0.4)" />
        </linearGradient>
      </defs>
    </g>
  );
}

function PulseNode({ city, x, y, ping, delay }: typeof NODES[0]) {
  return (
    <motion.div
      className="absolute flex flex-col items-center"
      style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: delay + 0.2 }}
    >
      <div className="relative">
        {/* Outer ripple rings */}
        <motion.div
          className="absolute -inset-2 rounded-full border border-indigo-400/20"
          initial={{ scale: 0.5, opacity: 0.6 }}
          animate={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 2, delay: delay + 0.5, repeat: Infinity, repeatDelay: 1 }}
        />
        <motion.div
          className="absolute -inset-1.5 rounded-full border border-indigo-400/15"
          initial={{ scale: 0.5, opacity: 0.4 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 2, delay: delay + 0.8, repeat: Infinity, repeatDelay: 1 }}
        />
        {/* Core dot */}
        <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-[0_0_8px_2px_rgba(99,102,241,0.5)]" />
      </div>
      <span className="mt-1.5 text-[9px] sm:text-[10px] text-white/50 whitespace-nowrap font-sans">
        {city}
      </span>
      <span className="text-[9px] sm:text-[10px] text-indigo-400 font-mono font-medium">
        {ping}
      </span>
    </motion.div>
  );
}

function LatencyMap() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <div ref={ref} className="relative h-44 sm:h-52 lg:h-56 w-full overflow-hidden rounded-lg">
      {/* Subtle dot grid background */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Connection lines with flowing light */}
      {inView && (
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {EDGES.map((edge) => (
            <FlowingEdge key={edge.id} {...edge} />
          ))}
        </svg>
      )}

      {/* Nodes with pulse ripple */}
      {inView && NODES.map((node, i) => (
        <PulseNode key={i} {...node} />
      ))}
    </div>
  );
}

/* ─── Zero Vercel Tax Card ────────────────────────────────────── */

function AnimatedCounter({ target, inView }: { target: number; inView: boolean }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(count, target, { duration: 1.5, ease: "easeOut" });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => { controls.stop(); unsub(); };
  }, [inView, target, count, rounded]);

  return <>{display}</>;
}

function CostComparison() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <div ref={ref} className="space-y-5">
      {/* Vercel cost */}
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-[11px] sm:text-xs text-white/35 font-sans">Vercel (locked-in)</span>
          <span className="text-sm sm:text-base text-white/50 font-mono font-semibold tabular-nums">
            $20.00<span className="text-white/20 text-[10px]">/mo</span>
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-red-500/50 via-orange-500/40 to-orange-400/30"
            initial={{ width: 0 }}
            animate={inView ? { width: "100%" } : {}}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Optimized cost */}
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-[11px] sm:text-xs text-white/35 font-sans">deployit.now (optimized)</span>
          <span className="text-sm sm:text-base text-emerald-400 font-mono font-semibold tabular-nums">
            $5.40<span className="text-emerald-400/50 text-[10px]">/mo</span>
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden relative">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 relative"
            initial={{ width: 0 }}
            animate={inView ? { width: "27%" } : {}}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
          {/* Glow behind green bar */}
          <motion.div
            className="absolute top-1/2 left-0 h-4 -translate-y-1/2 rounded-full bg-emerald-400/20 blur-md"
            initial={{ width: 0 }}
            animate={inView ? { width: "27%" } : {}}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Savings pill — glass-green with outer glow */}
      <motion.div
        className="savings-pill flex items-center justify-center gap-2 py-2.5 px-4 rounded-full mx-auto w-fit"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ delay: 1, type: "spring", stiffness: 200 }}
      >
        <Zap className="w-3.5 h-3.5 text-emerald-300" />
        <span className="text-xs sm:text-sm text-emerald-300 font-mono font-semibold tabular-nums">
          <AnimatedCounter target={73} inView={inView} />% saved monthly
        </span>
      </motion.div>

      <div className="text-[10px] text-white/15 text-center font-sans">
        Based on avg Next.js app with 100K monthly requests
      </div>
    </div>
  );
}

/* ─── Auto Secret Injection Card ──────────────────────────────── */

function RailwayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path
        d="M4.5 11.5h15M4.5 15.5h15M7.5 3.5l-3 16M16.5 3.5l3 16M10 3.5h4"
        stroke="#C084FC"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloudflareIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path
        d="M16.5 16H7a5 5 0 0 1-.5-9.96A7.5 7.5 0 0 1 21 10.5a4.5 4.5 0 0 1-1 8.5"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 16l3-4.5h-4L14 8"
        stroke="#FBBF24"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SecretSync() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <div ref={ref} className="py-4 sm:py-6 space-y-4">
      {/* Flow diagram */}
      <div className="flex items-center justify-center gap-0">
        {/* Railway node */}
        <motion.div
          className="flex flex-col items-center gap-2"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <div className="bento-icon-node w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-violet-500/10 border border-violet-500/15">
            <RailwayIcon />
          </div>
          <span className="text-[9px] sm:text-[10px] text-white/35 font-sans">Railway DB</span>
        </motion.div>

        {/* Animated dashed flow line */}
        <div className="relative w-16 sm:w-24 h-8 flex items-center justify-center -mt-4">
          <svg className="w-full h-full" viewBox="0 0 96 32" fill="none">
            {/* Dashed base */}
            <line x1="4" y1="16" x2="92" y2="16" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="4 4" />
            {/* Animated flowing dash */}
            {inView && (
              <motion.line
                x1="4" y1="16" x2="92" y2="16"
                stroke="url(#secret-flow-grad)"
                strokeWidth="1.5"
                strokeDasharray="6 10"
                strokeLinecap="round"
                initial={{ strokeDashoffset: 16 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
            )}
            <defs>
              <linearGradient id="secret-flow-grad" x1="0" y1="0" x2="96" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#6366F1" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.4" />
              </linearGradient>
            </defs>
          </svg>
          {/* Dollar sign floating along path */}
          {inView && (
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 text-[10px] font-mono text-indigo-300/70 font-bold bg-black/60 rounded px-1"
              initial={{ left: "10%", opacity: 0 }}
              animate={{ left: ["10%", "80%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear", times: [0, 0.1, 0.85, 1] }}
            >
              $ENV
            </motion.div>
          )}
        </div>

        {/* Cloudflare node */}
        <motion.div
          className="flex flex-col items-center gap-2"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="bento-icon-node w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-amber-500/10 border border-amber-500/15">
            <CloudflareIcon />
          </div>
          <span className="text-[9px] sm:text-[10px] text-white/35 font-sans">Cloudflare</span>
        </motion.div>
      </div>

      {/* Injected secret readout */}
      <motion.div
        className="p-2.5 sm:p-3 rounded-lg bg-white/[0.02] border border-white/5 font-mono text-[10px] sm:text-xs overflow-hidden"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ delay: 0.6 }}
      >
        <span className="text-violet-400/80">DATABASE_URL</span>
        <span className="text-white/15">=</span>
        <span className="text-white/20 break-all">postgresql://****@neon.tech/prod</span>
      </motion.div>
    </div>
  );
}

/* ─── Bento Container ─────────────────────────────────────────── */

function BentoCard({
  children,
  icon: Icon,
  iconColor,
  iconBg,
  title,
  description,
  delay,
  className = "",
}: {
  children: React.ReactNode;
  icon: typeof Globe;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
  delay: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      className={`bento-card group relative p-5 sm:p-6 transition-all duration-500 ${className}`}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`bento-icon-node p-2 rounded-lg ${iconBg} border border-white/[0.06] transition-transform duration-300 group-hover:-translate-y-1`}
        >
          <Icon className={`w-4 h-4 ${iconColor} transition-all duration-300 group-hover:drop-shadow-[0_0_6px_currentColor]`} />
        </div>
        <h3 className="text-sm font-medium font-sans text-white/90">{title}</h3>
      </div>
      <p className="text-[11px] sm:text-xs text-white/30 leading-relaxed mb-3 font-sans">
        {description}
      </p>

      {children}
    </motion.div>
  );
}

export default function BentoGrid() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative px-4 sm:px-6 py-20 sm:py-32" id="features">
      <div className="max-w-6xl mx-auto">
        {/* Section heading */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight font-sans">
            Intelligence at every layer
          </h2>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-white/35 max-w-md mx-auto font-sans">
            Three autonomous systems working together to optimize your entire
            deployment pipeline.
          </p>
        </motion.div>

        {/* Unified Bento Container */}
        <div className="bento-container relative rounded-2xl sm:rounded-3xl p-2 sm:p-3">
          {/* Circuit-board trace background */}
          <div className="circuit-bg absolute inset-0 rounded-2xl sm:rounded-3xl overflow-hidden pointer-events-none" />

          {/* Card grid */}
          <div className="relative grid sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
            <BentoCard
              icon={Globe}
              iconColor="text-indigo-400"
              iconBg="bg-indigo-500/10"
              title="Latency-Aware Routing"
              description="Automatically route traffic to the closest edge node. Real-time ping monitoring across every region."
              delay={0.1}
              className="sm:col-span-2 lg:col-span-1"
            >
              <LatencyMap />
            </BentoCard>

            <BentoCard
              icon={DollarSign}
              iconColor="text-emerald-400"
              iconBg="bg-emerald-500/10"
              title="Zero Vercel Tax"
              description="Route heavy compute to Railway and static assets to Cloudflare. Keep only what matters on Vercel."
              delay={0.2}
            >
              <CostComparison />
            </BentoCard>

            <BentoCard
              icon={KeyRound}
              iconColor="text-violet-400"
              iconBg="bg-violet-500/10"
              title="Auto Secret Injection"
              description="Provision databases and auto-inject connection strings across deployments. Zero config."
              delay={0.3}
            >
              <SecretSync />
            </BentoCard>
          </div>
        </div>
      </div>
    </section>
  );
}
