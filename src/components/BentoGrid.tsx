"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  useSpring,
  animate,
} from "framer-motion";
import { useRef, useEffect, useState, useCallback } from "react";
import { Globe, DollarSign, KeyRound, Zap } from "lucide-react";

/* ═══════════════════════════════════════════════════════════════════
   CARD 1 — Latency-Aware Routing
   ═══════════════════════════════════════════════════════════════════ */

const NODE_DATA = [
  { city: "New York", x: 22, y: 30, basePing: 8, delay: 0 },
  { city: "London", x: 47, y: 22, basePing: 11, delay: 0.25 },
  { city: "Tokyo", x: 80, y: 32, basePing: 12, delay: 0.5 },
  { city: "São Paulo", x: 28, y: 66, basePing: 22, delay: 0.75 },
  { city: "Sydney", x: 83, y: 70, basePing: 19, delay: 1.0 },
];

const EDGES = NODE_DATA.slice(1).map((to, i) => ({
  x1: NODE_DATA[0].x,
  y1: NODE_DATA[0].y,
  x2: to.x,
  y2: to.y,
  delay: to.delay,
  id: `e${i}`,
}));

/* Flowing dashed line with a light-packet traveling dot-to-dot */
function FlowingEdge({ x1, y1, x2, y2, delay, id }: (typeof EDGES)[0]) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const trail = len * 0.18;
  const gap = len - trail;

  return (
    <g>
      {/* Static dim dashed base */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke="rgba(99,102,241,0.06)"
        strokeWidth="0.25"
        strokeDasharray="1.5 3"
      />
      {/* Traveling bright packet */}
      <motion.line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={`url(#${id}-g)`}
        strokeWidth="0.7"
        strokeLinecap="round"
        strokeDasharray={`${trail} ${gap}`}
        initial={{ strokeDashoffset: trail }}
        animate={{ strokeDashoffset: -(gap + trail) }}
        transition={{
          duration: 2.4,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
          repeatDelay: 0.8,
        }}
      />
      {/* Soft glow behind packet */}
      <motion.line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={`url(#${id}-gl)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${trail} ${gap}`}
        initial={{ strokeDashoffset: trail }}
        animate={{ strokeDashoffset: -(gap + trail) }}
        transition={{
          duration: 2.4,
          delay,
          repeat: Infinity,
          ease: [0.4, 0, 0.2, 1],
          repeatDelay: 0.8,
        }}
        opacity={0.25}
      />
      <defs>
        <linearGradient id={`${id}-g`} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
          <stop offset="0%" stopColor="rgba(99,102,241,0)" />
          <stop offset="35%" stopColor="rgba(129,120,246,0.85)" />
          <stop offset="100%" stopColor="rgba(99,102,241,0.95)" />
        </linearGradient>
        <linearGradient id={`${id}-gl`} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
          <stop offset="0%" stopColor="rgba(99,102,241,0)" />
          <stop offset="40%" stopColor="rgba(129,120,246,0.25)" />
          <stop offset="100%" stopColor="rgba(99,102,241,0.35)" />
        </linearGradient>
      </defs>
    </g>
  );
}

/* Node with ripple + jittering ping */
function PulseNode({ city, x, y, basePing, delay }: (typeof NODE_DATA)[0]) {
  const [ping, setPing] = useState(basePing);

  // Jitter: flicker ping ±1 every 1.5–3s
  useEffect(() => {
    const jitter = () => {
      setPing(basePing + (Math.random() > 0.5 ? 1 : 0));
    };
    const id = setInterval(jitter, 1500 + Math.random() * 1500);
    return () => clearInterval(id);
  }, [basePing]);

  return (
    <motion.div
      className="absolute flex flex-col items-center pointer-events-none"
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
          animate={{ scale: 2.8, opacity: 0 }}
          transition={{ duration: 2.2, delay: delay + 0.5, repeat: Infinity, repeatDelay: 0.8 }}
        />
        <motion.div
          className="absolute -inset-1.5 rounded-full border border-indigo-400/10"
          initial={{ scale: 0.5, opacity: 0.35 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 2.2, delay: delay + 0.9, repeat: Infinity, repeatDelay: 0.8 }}
        />
        {/* Core dot */}
        <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-[0_0_10px_3px_rgba(99,102,241,0.5)]" />
      </div>
      <span className="mt-1.5 text-[9px] sm:text-[10px] text-white/45 whitespace-nowrap font-sans leading-none">
        {city}
      </span>
      <span className="text-[9px] sm:text-[10px] text-indigo-400 font-mono font-semibold leading-none mt-0.5 tabular-nums">
        {ping}ms
      </span>
    </motion.div>
  );
}

function LatencyMap() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} className="relative h-44 sm:h-52 lg:h-56 w-full overflow-hidden rounded-xl mt-1">
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.6) 0.5px, transparent 0.5px)",
          backgroundSize: "20px 20px",
        }}
      />
      {/* Edges */}
      {inView && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {EDGES.map((e) => <FlowingEdge key={e.id} {...e} />)}
        </svg>
      )}
      {/* Nodes */}
      {inView && NODE_DATA.map((n, i) => <PulseNode key={i} {...n} />)}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CARD 2 — Zero Vercel Tax
   ═══════════════════════════════════════════════════════════════════ */

function AnimatedCounter({ target, inView }: { target: number; inView: boolean }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const ctrl = animate(count, target, { duration: 1.8, ease: "easeOut" });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => { ctrl.stop(); unsub(); };
  }, [inView, target, count, rounded]);

  return <>{display}</>;
}

function CostComparison() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} className="space-y-5 mt-1">
      {/* Vercel bar */}
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-[11px] sm:text-xs text-white/30 font-sans">Vercel (locked-in)</span>
          <span className="text-sm sm:text-base text-white/45 font-mono font-semibold tabular-nums tracking-tight">
            $20.00<span className="text-white/15 text-[10px] ml-0.5">/mo</span>
          </span>
        </div>
        <div className="h-[9px] rounded-full bg-white/[0.03] overflow-hidden border border-white/[0.04]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-orange-500/70 via-orange-400/50 to-amber-400/30"
            initial={{ width: 0 }}
            animate={inView ? { width: "100%" } : {}}
            transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.1 }}
          />
        </div>
      </div>

      {/* Optimized bar */}
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-[11px] sm:text-xs text-white/30 font-sans">deployit.now (optimized)</span>
          <span className="text-sm sm:text-base text-emerald-400 font-mono font-semibold tabular-nums tracking-tight">
            $5.40<span className="text-emerald-400/40 text-[10px] ml-0.5">/mo</span>
          </span>
        </div>
        <div className="h-[9px] rounded-full bg-white/[0.03] overflow-hidden border border-white/[0.04] relative">
          {/* Glow behind green bar */}
          <motion.div
            className="absolute top-1/2 left-0 h-5 -translate-y-1/2 rounded-full bg-emerald-400/20 blur-lg"
            initial={{ width: 0 }}
            animate={inView ? { width: "27%" } : {}}
            transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.35 }}
          />
          {/* Bar */}
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-300 relative z-10"
            initial={{ width: 0 }}
            animate={inView ? { width: "27%" } : {}}
            transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.35 }}
          />
        </div>
      </div>

      {/* Savings pill */}
      <motion.div
        className="savings-pill flex items-center justify-center gap-2 py-2.5 px-5 rounded-full mx-auto w-fit"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ delay: 1.2, type: "spring", stiffness: 180, damping: 14 }}
      >
        <Zap className="w-3.5 h-3.5 text-emerald-300" />
        <span className="text-xs sm:text-sm text-emerald-300 font-mono font-semibold tabular-nums">
          <AnimatedCounter target={73} inView={inView} />% saved monthly
        </span>
      </motion.div>

      <p className="text-[10px] text-white/12 text-center font-sans">
        Based on avg Next.js app with 100K monthly requests
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CARD 3 — Auto Secret Injection
   ═══════════════════════════════════════════════════════════════════ */

function RailwayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4.5 11.5h15M4.5 15.5h15M7.5 3.5l-3 16M16.5 3.5l3 16M10 3.5h4"
        stroke="#C084FC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloudflareIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M16.5 16H7a5 5 0 0 1-.5-9.96A7.5 7.5 0 0 1 21 10.5a4.5 4.5 0 0 1-1 8.5"
        stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 16l3-4.5h-4L14 8"
        stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Typewriter reveal for the DATABASE_URL code block */
function TypewriterCode({ inView }: { inView: boolean }) {
  const full = "postgresql://****@neon.tech/prod";
  const [revealed, setRevealed] = useState(0);
  const [scanX, setScanX] = useState(-100);

  useEffect(() => {
    if (!inView) return;
    let i = 0;
    const id = setInterval(() => {
      i++;
      setRevealed(i);
      if (i >= full.length) clearInterval(id);
    }, 35);
    return () => clearInterval(id);
  }, [inView]);

  // Highlight scan effect after typewriter completes
  useEffect(() => {
    if (revealed < full.length) return;
    const timeout = setTimeout(() => {
      let start: number;
      const duration = 800;
      const step = (ts: number) => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        setScanX(-10 + p * 120);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 200);
    return () => clearTimeout(timeout);
  }, [revealed]);

  return (
    <motion.div
      className="p-3 sm:p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] font-mono text-[10px] sm:text-xs overflow-hidden relative"
      initial={{ opacity: 0, y: 8 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.8, duration: 0.4 }}
    >
      {/* Highlight scan overlay */}
      <div
        className="absolute inset-y-0 w-12 pointer-events-none z-10"
        style={{
          left: `${scanX}%`,
          background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.08), transparent)",
        }}
      />

      <span className="text-violet-400/80">DATABASE_URL</span>
      <span className="text-white/10">=</span>
      <span className="text-white/25">{full.slice(0, revealed)}</span>
      {revealed < full.length && (
        <span className="inline-block w-[5px] h-3.5 bg-violet-400/60 align-middle ml-px typewriter-cursor" />
      )}
    </motion.div>
  );
}

function SecretSync() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} className="py-3 sm:py-5 space-y-4 mt-1">
      {/* Flow diagram */}
      <div className="flex items-center justify-center">
        {/* Railway node */}
        <motion.div
          className="flex flex-col items-center gap-2 shrink-0"
          initial={{ opacity: 0, x: -12 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center bg-violet-500/8 border border-violet-500/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <RailwayIcon />
          </div>
          <span className="text-[9px] sm:text-[10px] text-white/30 font-sans">Railway DB</span>
        </motion.div>

        {/* Animated connection with traveling pulse dot */}
        <div className="relative w-20 sm:w-28 h-10 flex items-center justify-center -mt-5 mx-1">
          <svg className="w-full h-full" viewBox="0 0 112 40" fill="none">
            {/* Dashed base */}
            <line x1="8" y1="20" x2="104" y2="20"
              stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="3 5" />

            {/* Traveling glow pulse */}
            {inView && (
              <>
                {/* Outer glow of pulse */}
                <motion.circle
                  r="5"
                  cy="20"
                  fill="rgba(99,102,241,0.15)"
                  initial={{ cx: 8 }}
                  animate={{ cx: [8, 104] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    repeatDelay: 0.5,
                    repeatType: "loop",
                  }}
                />
                {/* Core bright dot */}
                <motion.circle
                  r="2"
                  cy="20"
                  fill="rgba(139,92,246,0.9)"
                  initial={{ cx: 8 }}
                  animate={{ cx: [8, 104] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    repeatDelay: 0.5,
                    repeatType: "loop",
                  }}
                />
              </>
            )}
          </svg>

          {/* Floating label */}
          {inView && (
            <motion.span
              className="absolute top-0 left-1/2 -translate-x-1/2 text-[8px] sm:text-[9px] font-mono text-indigo-300/40 whitespace-nowrap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              secret sync
            </motion.span>
          )}
        </div>

        {/* Cloudflare node */}
        <motion.div
          className="flex flex-col items-center gap-2 shrink-0"
          initial={{ opacity: 0, x: 12 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center bg-amber-500/8 border border-amber-500/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <CloudflareIcon />
          </div>
          <span className="text-[9px] sm:text-[10px] text-white/30 font-sans">Cloudflare</span>
        </motion.div>
      </div>

      {/* Typewriter code block */}
      <TypewriterCode inView={inView} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   TILTABLE GLASS CARD WRAPPER
   ═══════════════════════════════════════════════════════════════════ */

function GlassCard({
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
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  // Tilt on hover
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [3, -3]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-3, 3]), { stiffness: 200, damping: 20 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      ref={ref}
      className={`feature-card group relative rounded-2xl p-5 sm:p-6 ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.3 } }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Inner glow */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ boxShadow: "inset 0 1px 30px rgba(99,102,241,0.04)" }}
      />

      {/* Header */}
      <div className="flex items-center gap-3 mb-3 relative">
        <div
          className={`p-2.5 rounded-xl ${iconBg} border border-white/[0.05] transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_0_14px_rgba(99,102,241,0.12)]`}
        >
          <Icon className={`w-4 h-4 ${iconColor} transition-all duration-300 group-hover:drop-shadow-[0_0_8px_currentColor]`} />
        </div>
        <h3 className="text-sm font-medium font-sans text-white/85 tracking-tight">{title}</h3>
      </div>
      <p className="text-[11px] sm:text-xs text-white/25 leading-relaxed font-sans">
        {description}
      </p>
      {children}
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SECTION EXPORT
   ═══════════════════════════════════════════════════════════════════ */

export default function BentoGrid() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative px-4 sm:px-6 py-20 sm:py-32" id="features">
      {/* Faint fixed radial gradient behind section */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse,rgba(99,102,241,0.06)_0%,transparent_70%)]" />
      </div>

      <div className="max-w-6xl mx-auto relative">
        {/* Heading */}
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
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-white/30 max-w-md mx-auto font-sans">
            Three autonomous systems working together to optimize your entire
            deployment pipeline.
          </p>
        </motion.div>

        {/* Unified container */}
        <div className="bento-container relative rounded-2xl sm:rounded-3xl p-1.5 sm:p-2.5">
          {/* Circuit trace background */}
          <div className="circuit-bg absolute inset-0 rounded-2xl sm:rounded-3xl overflow-hidden pointer-events-none" />

          {/* Cards */}
          <div className="relative grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5 sm:gap-2.5">
            <GlassCard
              icon={Globe}
              iconColor="text-indigo-400"
              iconBg="bg-indigo-500/10"
              title="Latency-Aware Routing"
              description="Real-time global edge routing with live ping monitoring. Requests land on the fastest node automatically."
              delay={0.1}
              className="sm:col-span-2 lg:col-span-1"
            >
              <LatencyMap />
            </GlassCard>

            <GlassCard
              icon={DollarSign}
              iconColor="text-emerald-400"
              iconBg="bg-emerald-500/10"
              title="Zero Vercel Tax"
              description="Route heavy compute to Railway and static assets to Cloudflare. Keep only what matters on Vercel."
              delay={0.2}
            >
              <CostComparison />
            </GlassCard>

            <GlassCard
              icon={KeyRound}
              iconColor="text-violet-400"
              iconBg="bg-violet-500/10"
              title="Auto Secret Injection"
              description="Provision databases and auto-inject connection strings across every deployment target. Zero config."
              delay={0.3}
            >
              <SecretSync />
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}
