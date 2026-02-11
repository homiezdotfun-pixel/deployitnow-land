"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Check,
  ArrowRight,
  Infinity,
  Globe,
  KeyRound,
  BarChart3,
} from "lucide-react";

const FEATURES = [
  { icon: Infinity, text: "Unlimited Repositories" },
  { icon: Globe, text: "Edge-First Routing (All Regions)" },
  { icon: KeyRound, text: "Auto-Secret Sync Across Providers" },
  { icon: BarChart3, text: "Weekly Cost Audit Reports" },
];

export default function Pricing() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative px-4 sm:px-6 py-20 sm:py-32" id="pricing">
      <div className="max-w-lg mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            One plan. No surprises.
          </h2>
          <p className="mt-4 text-white/40">
            Everything included. Pay less than what you'll save.
          </p>
        </motion.div>

        <motion.div
          className="relative glass-card p-6 sm:p-8 text-center overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2 }}
        >
          {/* Subtle gradient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-indigo-500/10 rounded-full blur-3xl -z-10" />

          <div className="text-xs font-medium text-indigo-400 uppercase tracking-wider mb-4">
            Pro Orchestrator
          </div>

          <div className="flex items-baseline justify-center gap-1 mb-2">
            <span className="text-4xl sm:text-5xl font-bold tracking-tight">$19.99</span>
            <span className="text-white/30 text-lg">/mo</span>
          </div>

          <p className="text-sm text-white/30 mb-8">
            Pays for itself in the first week
          </p>

          <div className="space-y-3 text-left mb-8">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.text}
                className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-white/[0.02] transition-colors"
                initial={{ opacity: 0, x: -10 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <div className="p-1 rounded-md bg-indigo-500/10">
                  <feature.icon className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <span className="text-sm text-white/60">{feature.text}</span>
              </motion.div>
            ))}
          </div>

          <button className="cta-button cta-pulse group w-full py-4 rounded-xl text-sm font-medium text-white transition-transform hover:scale-105 cursor-pointer">
            <span className="flex items-center justify-center gap-2">
              Start Optimizing
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>

          <p className="mt-4 text-[11px] text-white/20">
            14-day free trial. No credit card required.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
