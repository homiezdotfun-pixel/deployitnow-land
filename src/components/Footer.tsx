"use client";

import { Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 px-4 sm:px-6 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <span className="text-sm font-medium text-white/60">
            deployit.now
          </span>
          <nav className="flex items-center gap-5 text-xs text-white/30">
            <a
              href="#"
              className="hover:text-white/60 transition-colors"
            >
              Docs
            </a>
            <a
              href="#"
              className="hover:text-white/60 transition-colors"
            >
              Privacy
            </a>
            <a
              href="#"
              className="hover:text-white/60 transition-colors"
            >
              Twitter
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/20">
          <Activity className="w-3 h-3 text-emerald-400" />
          <span className="text-emerald-400/60">System Optimal</span>
          <span className="text-white/10">|</span>
          <span>Global Latency 14ms</span>
        </div>
      </div>
    </footer>
  );
}
