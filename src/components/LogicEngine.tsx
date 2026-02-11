"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { FileCode, Sparkles } from "lucide-react";

const YAML_CODE = `name: deploy-prod
on: push
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build
      - name: Deploy to Vercel
        env:
          VERCEL_TOKEN: \${{ secrets.VERCEL }}
        run: vercel --prod
      - name: Deploy API to Railway
        env:
          RAILWAY_TOKEN: \${{ secrets.RW }}
        run: railway up --service api
      - name: Deploy Workers
        run: wrangler deploy
      - name: Sync Secrets
        run: |
          echo "DB_URL=..." >> .env
          vercel env pull
          railway variables set DB_URL=...
      # 47 more lines...`;

const DEPLOYIT_CODE = `{
  "name": "my-saas-app",
  "orchestrator": "deployit.now",
  "targets": "auto-detect",
  "secrets": "auto-sync",
  "cost-limit": "$20/mo"
}

// That's it. One file.
// deployit.now handles the rest.`;

export default function LogicEngine() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [activeTab, setActiveTab] = useState<"before" | "after">("before");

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
            Before vs. After
          </h2>
          <p className="mt-4 text-white/40 max-w-md mx-auto">
            Replace 200 lines of CI/CD config with a single deployment
            manifest.
          </p>
        </motion.div>

        {/* Toggle */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.2 }}
        >
          <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              onClick={() => setActiveTab("before")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                activeTab === "before"
                  ? "bg-white/10 text-white"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              <FileCode className="w-3.5 h-3.5 inline mr-2" />
              Manual CI/CD
            </button>
            <button
              onClick={() => setActiveTab("after")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                activeTab === "after"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/20"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 inline mr-2" />
              deployit.now
            </button>
          </div>
        </motion.div>

        {/* Code panels */}
        <motion.div
          className="glass-card overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3 }}
        >
          {/* Tab bar */}
          <div className="flex items-center gap-2 px-3 sm:px-5 py-3 border-b border-white/5">
            <div className="flex gap-1.5 shrink-0">
              <div className="w-3 h-3 rounded-full bg-white/10" />
              <div className="w-3 h-3 rounded-full bg-white/10" />
              <div className="w-3 h-3 rounded-full bg-white/10" />
            </div>
            <span className="text-[10px] sm:text-xs text-white/30 font-mono ml-2 truncate">
              {activeTab === "before"
                ? ".github/workflows/deploy.yml"
                : "deployit.config.json"}
            </span>
            {activeTab === "before" && (
              <span className="ml-auto text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/10 whitespace-nowrap hidden sm:inline">
                63 lines • 3 providers • manual secrets
              </span>
            )}
            {activeTab === "after" && (
              <span className="ml-auto text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 whitespace-nowrap hidden sm:inline">
                5 lines • auto-orchestrated
              </span>
            )}
          </div>

          <div className="p-4 sm:p-6 font-mono text-xs sm:text-sm min-h-[300px] sm:min-h-[380px] overflow-x-auto">
            {activeTab === "before" ? (
              <pre className="text-white/40 leading-relaxed whitespace-pre-wrap">
                <code>{YAML_CODE}</code>
              </pre>
            ) : (
              <motion.pre
                className="text-indigo-300/80 leading-relaxed whitespace-pre-wrap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <code>{DEPLOYIT_CODE}</code>
              </motion.pre>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
