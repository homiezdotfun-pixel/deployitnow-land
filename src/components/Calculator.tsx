"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState, useMemo } from "react";
import { Calculator as CalcIcon, TrendingDown } from "lucide-react";

export default function Calculator() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [traffic, setTraffic] = useState(250); // in thousands

  const costs = useMemo(() => {
    const k = traffic;
    // Simplified cost models
    const vercelCost = 20 + k * 0.06; // base + bandwidth
    const optimized = 5 + k * 0.015; // smarter routing
    const savings = vercelCost - optimized;
    const percent = Math.round((savings / vercelCost) * 100);
    return {
      vercel: vercelCost.toFixed(2),
      optimized: optimized.toFixed(2),
      savings: savings.toFixed(2),
      percent,
    };
  }, [traffic]);

  return (
    <section className="relative px-4 sm:px-6 py-20 sm:py-32" id="calculator">
      <div className="max-w-3xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            See what you'll save
          </h2>
          <p className="mt-4 text-white/40 max-w-md mx-auto">
            Drag the slider to see real savings based on your monthly traffic.
          </p>
        </motion.div>

        <motion.div
          className="glass-card p-5 sm:p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2 }}
        >
          {/* Slider */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm text-white/50">Monthly Requests</label>
              <span className="text-sm font-mono text-indigo-400">
                {traffic}K
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={1000}
              step={10}
              value={traffic}
              onChange={(e) => setTraffic(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer
                bg-white/10
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-5
                [&::-webkit-slider-thumb]:h-5
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-indigo-400
                [&::-webkit-slider-thumb]:shadow-lg
                [&::-webkit-slider-thumb]:shadow-indigo-500/30
                [&::-webkit-slider-thumb]:cursor-grab
                [&::-webkit-slider-thumb]:active:cursor-grabbing"
            />
            <div className="flex justify-between text-[10px] text-white/20 mt-1">
              <span>10K</span>
              <span>1M</span>
            </div>
          </div>

          {/* Cost comparison */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-xs text-white/30 mb-1">Single Provider</div>
              <div className="text-2xl font-semibold text-white/60 font-mono">
                ${costs.vercel}
              </div>
              <div className="text-[10px] text-white/20 mt-1">per month</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
              <div className="text-xs text-emerald-400/60 mb-1">
                With deployit.now
              </div>
              <div className="text-2xl font-semibold text-emerald-400 font-mono">
                ${costs.optimized}
              </div>
              <div className="text-[10px] text-emerald-400/40 mt-1">
                per month
              </div>
            </div>
          </div>

          {/* Savings */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 py-4 rounded-xl bg-gradient-to-r from-indigo-500/5 to-violet-500/5 border border-indigo-500/10">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-indigo-400" />
              <span className="text-base sm:text-lg font-medium">
                Save{" "}
                <span className="text-indigo-400 font-mono">
                  ${costs.savings}
                </span>{" "}
                /month
              </span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300">
              {costs.percent}% less
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
