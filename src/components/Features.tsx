"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Cpu,
  Database,
  ShieldAlert,
  ArrowRightLeft,
} from "lucide-react";

const FEATURES = [
  {
    icon: Cpu,
    title: "Edge-First Routing",
    description:
      "Automatically push APIs to Cloudflare Workers for 0ms cold starts. Static assets go to the cheapest CDN.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  {
    icon: Database,
    title: "Serverless DB Orchestration",
    description:
      "Spin up Neon or Railway databases on demand and auto-inject connection secrets into every service.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    icon: ShieldAlert,
    title: "Cost Guard",
    description:
      "Real-time alerts when Vercel bandwidth is about to spike your bill. Auto-throttle or reroute before overages hit.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    icon: ArrowRightLeft,
    title: "One-Click Migration",
    description:
      "Move your entire stack between cloud providers in 60 seconds. No rewrite, no downtime, no lock-in.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
];

export default function Features() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative px-4 sm:px-6 py-20 sm:py-32">
      <div className="max-w-5xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Everything you need to ship faster
          </h2>
          <p className="mt-4 text-white/40 max-w-md mx-auto">
            Four autonomous systems that replace your entire DevOps pipeline.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-4">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              className="glass-card p-6 group transition-all duration-300 hover:scale-[1.02]"
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`p-2.5 rounded-xl ${feature.bg} transition-shadow duration-300 group-hover:shadow-lg group-hover:shadow-indigo-500/5`}
                >
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <div>
                  <h3 className="text-base font-medium mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-white/35 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
