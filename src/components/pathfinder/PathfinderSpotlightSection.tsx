import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Cpu,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { PathfinderSubroute } from "./PathfinderHub";

interface PathfinderSpotlightSectionProps {
  onLaunchPathfinder: (subroute?: PathfinderSubroute) => void;
}

export default function PathfinderSpotlightSection({
  onLaunchPathfinder,
}: PathfinderSpotlightSectionProps) {
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <section
      id="pathfinder-spotlight"
      className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-[#050914] text-white py-20 lg:py-24"
    >
      {/* Architectural AI grid & cobalt-violet focal illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-tech-grid opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_15%,rgba(0,136,255,0.22),transparent_65%),radial-gradient(ellipse_50%_45%_at_12%_85%,rgba(124,58,237,0.18),transparent_60%)]"
      />

      <div className="relative max-w-[1240px] mx-auto px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Pitch (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono-nums text-xs font-semibold tracking-wide text-sky-400">
              <Compass className="w-4 h-4 shrink-0" />
              <span>Pathfinder AI · Decision-Support Platform</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-violet-300">Academic &amp; Tech Guidance</span>
            </div>

            <h2 className="font-display font-bold tracking-tight text-white leading-[1.08] text-[clamp(1.85rem,3.3vw,2.85rem)] max-w-[20ch]">
              Your future deserves a better direction.
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[60ch]">
              Built from years of advising Nigerian students, 3MTT fellows, and early-stage learners: Pathfinder AI helps undecided candidates discover accredited university courses and technology careers based on real strengths, genuine curiosity, and transparent evidence — never guesswork or hype.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onLaunchPathfinder("landing")}
                className="group inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-blue-600 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Discover Your Path</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setShowHowItWorks((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-200 hover:text-white border border-white/20 hover:border-sky-400/60 bg-white/5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>{showHowItWorks ? "Hide How It Works" : "Explore How It Works"}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Deterministic scoring + source-cited AI explanations</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>WAEC, NECO, JAMB/UTME &amp; 5 Non-Coding/Coding Tech Tracks</span>
            </div>
          </motion.div>

          {/* Right Dual Entry Cards (5 cols) */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <button
              type="button"
              onClick={() => onLaunchPathfinder("academic")}
              className="group text-left p-6 rounded-2xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] hover:border-sky-400/60 transition-all cursor-pointer space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono-nums text-xs font-semibold text-sky-400">
                  <GraduationCap className="w-4 h-4" />
                  <span>Pathway A · University Courses</span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Choose My University Course
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Separates what you perform well in from what you actually enjoy, then maps verified JAMB IBASS / NUC CCMAS subject requirements across Nigerian universities.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onLaunchPathfinder("technology")}
              className="group text-left p-6 rounded-2xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] hover:border-violet-400/60 transition-all cursor-pointer space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono-nums text-xs font-semibold text-violet-300">
                  <Cpu className="w-4 h-4" />
                  <span>Pathway B · Tech Careers</span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-violet-300 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Discover My Tech Career
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Explores Software Engineering, AI &amp; Data, Infrastructure &amp; Security, Product &amp; UI/UX Design, and non-coding technology leadership roles with honest starter projects.
              </p>
            </button>
          </div>
        </div>

        {/* Expandable 3-step explainer when Secondary CTA clicked */}
        {showHowItWorks && (
          <div className="p-6 rounded-2xl border border-white/15 bg-black/40 backdrop-blur-md grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <div className="font-mono-nums text-xs font-bold text-sky-400">
                01 · Guided Discovery
              </div>
              <h3 className="font-display text-sm font-bold text-white">
                Ability &amp; Interest Evaluated Separately
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Scoring well in Mathematics or Biology shouldn&apos;t trap you in a field you dislike — and financial constraints never hide ambitious paths.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-mono-nums text-xs font-bold text-sky-400">
                02 · Transparent Ranking
              </div>
              <h3 className="font-display text-sm font-bold text-white">
                Deterministic Match Engine
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Courses and tech paths are scored with open, auditable logic and documented Nigerian admission criteria rather than unverified AI guesses.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-mono-nums text-xs font-bold text-sky-400">
                03 · Roadmap &amp; Grounded Q&amp;A
              </div>
              <h3 className="font-display text-sm font-bold text-white">
                Side-by-Side Compare &amp; Next Steps
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Compare up to three matches, review starter projects and official university portals, and ask clarifying questions to the attached Pathfinder AI mentor.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
