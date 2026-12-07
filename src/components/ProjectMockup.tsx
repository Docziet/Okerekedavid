import { useState } from "react";
import { ArrowRight, CheckCircle2, Layers, Lock, ShieldCheck, Sparkles } from "lucide-react";
import type { VisualMockupType } from "../types/portfolio";

interface ProjectMockupProps {
  type: VisualMockupType;
  compact?: boolean;
}

export default function ProjectMockup({ type, compact = false }: ProjectMockupProps) {
  const [jambyteSubject, setJambyteSubject] = useState<"Physics" | "Math" | "Chem">("Physics");
  const [datameTab, setDatameTab] = useState<"com" | "ng">("ng");
  const [mentorTrack, setMentorTrack] = useState<0 | 1 | 2>(0);

  const label =
    type === "datamesolution-evolution"
      ? "Infrastructure & Fallback Flow Diagram"
      : type.startsWith("ux-")
        ? "Figma Presentation Artboard (Desktop + Mobile)"
        : "Architectural System Preview";

  const chromeUrl =
    type === "datamesolution-evolution"
      ? datameTab === "com"
        ? "datamesolution.com"
        : "datamesolution.ng"
      : type === "jambyte"
        ? "jambyte.vercel.app"
        : type === "bizmio"
          ? "bizmio.ai.studio"
          : type === "dwellingly"
            ? "dwellingly.ai.studio"
            : type === "finance"
              ? "datamefinance.ai.studio"
              : type === "mentorgrid"
                ? "mentorgrid · prototype"
                : type === "skillpath"
                  ? "skillpath-ai · architecture"
                  : type === "actionai"
                    ? "actionai · workflow"
                    : "figma.com/prototype";

  return (
    <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-[#EEF1F6]/85 dark:bg-[#080C14] bg-tech-dots p-3 sm:p-4 overflow-hidden select-none">
      {/* Framed Mockup Window */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] overflow-hidden shadow-sm">
        {/* Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F6F7FA] dark:bg-[#111827] text-[10px] font-mono-nums text-[#475569] dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-[#0C1018] dark:text-slate-200 font-semibold">
            <Lock className="w-2.5 h-2.5 text-[#1D4ED8] dark:text-blue-400" />
            <span>{chromeUrl}</span>
          </span>
          <span>{label}</span>
        </div>

        <div className="p-3.5">
          {type === "jambyte" && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 rounded-md bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800">
                  {(["Physics", "Math", "Chem"] as const).map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setJambyteSubject(subj);
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                        jambyteSubject === subj
                          ? "bg-[#1D4ED8] text-white"
                          : "text-[#475569] dark:text-slate-400"
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
                <span className="font-mono-nums text-[11px] font-semibold text-[#1D4ED8] dark:text-blue-400">
                  85 UTME Topics
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-[#0C1018] dark:text-white mb-1">
                    {jambyteSubject === "Physics"
                      ? "UTME CBT: Projectile Motion"
                      : jambyteSubject === "Math"
                        ? "UTME CBT: Quadratic Roots"
                        : "UTME CBT: Chemical Equilibrium"}
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400 leading-relaxed">
                    Structured syllabus-aligned revision paired with timed daily CBT practice.
                  </p>
                </div>
                {!compact && (
                  <div className="p-3 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-[#1D4ED8] dark:text-blue-400 mb-1">
                      AI Study Support Direction
                    </div>
                    <p className="text-[11px] text-[#475569] dark:text-slate-400 leading-relaxed">
                      Weak-topic identification and concept explanations anchored to syllabus context.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {type === "datamesolution-evolution" && (
            <div className="space-y-3 text-xs">
              {/* Interactive Domain Evolution Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex items-center p-0.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setDatameTab("com")}
                    className={`px-2.5 py-1 text-[11px] font-mono-nums font-semibold rounded-md transition-colors cursor-pointer ${
                      datameTab === "com"
                        ? "bg-white dark:bg-[#1D283E] text-[#0C1018] dark:text-white shadow-sm"
                        : "text-[#475569] dark:text-slate-400"
                    }`}
                  >
                    v1 · .com
                  </button>
                  <button
                    type="button"
                    onClick={() => setDatameTab("ng")}
                    className={`px-2.5 py-1 text-[11px] font-mono-nums font-semibold rounded-md transition-colors cursor-pointer ${
                      datameTab === "ng"
                        ? "bg-[#1D4ED8] text-white shadow-sm"
                        : "text-[#475569] dark:text-slate-400"
                    }`}
                  >
                    v2 · .ng
                  </button>
                </div>

                <span className="font-mono-nums text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                  13,840 users · 1,000+ Play Store
                </span>
              </div>

              {/* Architecture Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  className={`p-3 rounded-lg border transition-colors ${
                    datameTab === "com"
                      ? "bg-[#F6F7FA] dark:bg-[#131B2C] border-[#1D4ED8]/50 dark:border-blue-500/50"
                      : "bg-[#F6F7FA]/60 dark:bg-[#0B101B] border-slate-200/80 dark:border-slate-800/80"
                  }`}
                >
                  <div className="font-mono-nums text-[10px] font-semibold text-[#475569] dark:text-slate-400">
                    Baseline · datamesolution.com
                  </div>
                  <div className="font-semibold text-[#0C1018] dark:text-white mt-0.5">
                    Core VTU &amp; Subscription Storefront
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400 mt-1">
                    Data, airtime, cable TV, electricity, bulk SMS &amp; reseller tiers.
                  </p>
                </div>

                <div
                  className={`p-3 rounded-lg border transition-colors ${
                    datameTab === "ng"
                      ? "bg-[#1D4ED8]/[0.05] dark:bg-blue-500/[0.08] border-[#1D4ED8]/50 dark:border-blue-500/50"
                      : "bg-[#F6F7FA]/60 dark:bg-[#0B101B] border-slate-200/80 dark:border-slate-800/80"
                  }`}
                >
                  <div className="font-mono-nums text-[10px] font-semibold text-[#1D4ED8] dark:text-blue-400">
                    Evolution · datamesolution.ng
                  </div>
                  <div className="font-semibold text-[#0C1018] dark:text-white mt-0.5">
                    Fallback &amp; Structured Operations
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-slate-400 mt-1">
                    Categorized plans, PIN/token delivery, WhatsApp bot &amp; refund safety.
                  </p>
                </div>
              </div>

              {/* Transaction Pipeline + Verified Growth Timeline */}
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-1.5 font-mono-nums text-[10px] text-[#475569] dark:text-slate-300">
                <span>Wallet Lock</span>
                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Primary API</span>
                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="inline-flex items-center gap-1 text-[#1D4ED8] dark:text-blue-400 font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  Fallback / Refund Guard
                </span>
                <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Receipt
                </span>
              </div>

              {!compact && (
                <div className="grid grid-cols-3 gap-2 pt-1 font-mono-nums text-[10px]">
                  <div className="p-2 rounded bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800">
                    <span className="text-[#475569] dark:text-slate-400">2023 Milestone</span>
                    <div className="font-bold text-[#0C1018] dark:text-white">5,000 Users</div>
                  </div>
                  <div className="p-2 rounded bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800">
                    <span className="text-[#475569] dark:text-slate-400">2025 Milestone</span>
                    <div className="font-bold text-[#0C1018] dark:text-white">10,000 Users</div>
                  </div>
                  <div className="p-2 rounded bg-[#1D4ED8]/[0.06] dark:bg-blue-500/10 border border-[#1D4ED8]/30 dark:border-blue-500/30">
                    <span className="text-[#1D4ED8] dark:text-blue-400">Dec 2026</span>
                    <div className="font-bold text-[#0C1018] dark:text-white">13,840 Users</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {type === "finance" && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10px] text-[#475569] dark:text-slate-400">Income &amp; Expense</div>
                <div className="font-mono-nums font-semibold text-[#0C1018] dark:text-white mt-0.5">
                  Categorized
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10px] text-[#475569] dark:text-slate-400">Loans &amp; Credit</div>
                <div className="font-mono-nums font-semibold text-[#0C1018] dark:text-white mt-0.5">
                  Owed / Borrowed
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10px] text-[#475569] dark:text-slate-400">WhatsApp &amp; AI</div>
                <div className="font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400 mt-0.5">
                  Editable Nudges
                </div>
              </div>
            </div>
          )}

          {type === "bizmio" && (
            <div className="p-3 rounded-lg bg-[#FAF6EE] dark:bg-[#111B16] border border-emerald-900/20 dark:border-emerald-700/30 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#14532D] dark:text-emerald-400">
                  BizMIO · Warm Editorial Ledger
                </span>
                <span className="font-mono-nums text-[10px] text-[#475569] dark:text-slate-400">
                  bizmio.ai.studio
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="p-2 rounded bg-white dark:bg-[#17231D] border border-slate-200 dark:border-slate-800">
                  Daily Operations
                </div>
                <div className="p-2 rounded bg-white dark:bg-[#17231D] border border-slate-200 dark:border-slate-800">
                  Business Records
                </div>
                <div className="p-2 rounded bg-white dark:bg-[#17231D] border border-slate-200 dark:border-slate-800">
                  Calm Dashboard
                </div>
              </div>
            </div>
          )}

          {type === "dwellingly" && (
            <div className="p-3 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <div className="font-semibold text-[#0C1018] dark:text-white">
                Live Rental Infrastructure (Active Development): dwellingly.ai.studio
              </div>
              <p className="text-[11px] text-[#475569] dark:text-slate-400">
                Marketplace discovery, multi-unit tenancy history, Paystack &amp; NIP transfer verification,
                delegated management, and verified residential communities.
              </p>
            </div>
          )}

          {type === "mentorgrid" && (
            <div className="space-y-2.5 text-[11px]" onClick={(e) => e.stopPropagation()}>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { code: "Track 01", title: "HTML & Semantics", state: "Scaffolded" },
                    { code: "Track 02", title: "CSS Grid & Flex", state: "Exercises" },
                    { code: "Track 03", title: "JS DOM & State", state: "In Progress" },
                  ] as const
                ).map((item, idx) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setMentorTrack(idx as 0 | 1 | 2)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      mentorTrack === idx
                        ? "bg-[#1D4ED8]/[0.07] dark:bg-blue-500/15 border-[#1D4ED8] dark:border-blue-500"
                        : "bg-[#F6F7FA] dark:bg-[#131B2C] border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="font-mono-nums text-[10px] text-[#1D4ED8] dark:text-blue-400 font-semibold">
                      {item.code}
                    </div>
                    <div className="font-semibold text-[#0C1018] dark:text-white mt-0.5">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-[#475569] dark:text-slate-400 mt-0.5">
                      {item.state}
                    </div>
                  </button>
                ))}
              </div>
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[10px] text-[#475569] dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
                  <span>
                    {mentorTrack === 0
                      ? "Checkpoint: Accessible document structure & semantic landmarks"
                      : mentorTrack === 1
                        ? "Checkpoint: Responsive 12-column grid without horizontal overflow"
                        : "Checkpoint: Interactive DOM events & predictable state updates"}
                  </span>
                </span>
              </div>
            </div>
          )}

          {type === "skillpath" && (
            <div className="space-y-2.5 text-[11px]">
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800 font-mono-nums">
                <span className="text-[#0C1018] dark:text-white font-semibold">Next.js Client</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[#1D4ED8] dark:text-blue-400 font-semibold">FastAPI + Neon PG</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="inline-flex items-center gap-1 text-[#0C1018] dark:text-white font-semibold">
                  <Sparkles className="w-3 h-3 text-sky-500" />
                  Groq / Gemini
                </span>
              </div>
              {!compact && (
                <div className="grid grid-cols-2 gap-2 text-[10px] text-[#475569] dark:text-slate-400">
                  <div className="p-2 rounded bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800">
                    Deterministic Skill Mastery State
                  </div>
                  <div className="p-2 rounded bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800">
                    Rubric-Constrained AI Coaching Hints
                  </div>
                </div>
              )}
            </div>
          )}

          {type === "actionai" && (
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800">
                Raw Chat Thread &rarr;
              </div>
              <div className="p-2.5 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200/80 dark:border-slate-800 text-[#1D4ED8] dark:text-blue-400">
                Tasks · Deadlines · Open Questions
              </div>
            </div>
          )}

          {type.startsWith("ux-") && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-[11px]">
              {/* Desktop Artboard */}
              <div className="sm:col-span-8 p-3 rounded-lg bg-[#F6F7FA] dark:bg-[#131B2C] border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-mono-nums text-[10px] font-semibold text-[#0C1018] dark:text-white">
                    <Layers className="w-3 h-3 text-[#1D4ED8] dark:text-blue-400" />
                    Desktop Artboard · 1440px
                  </span>
                  <span className="font-mono-nums text-[9px] text-amber-700 dark:text-amber-400">
                    Figma Prototype
                  </span>
                </div>
                <p className="text-[#475569] dark:text-slate-300 leading-relaxed">
                  {type === "ux-dreamfund"
                    ? "Student & cause crowdfunding FigJam IA, approval flows & journey mapping."
                    : type === "ux-brainbench"
                      ? "Training tracks & CBT readiness web architecture prototype."
                      : type === "ux-airbnb"
                        ? "Destination search prominence & editorial listing hierarchy exercise."
                        : type === "ux-kuda"
                          ? "Unofficial Kuda banking hero & navigation redesign exploration."
                          : "Unofficial FinTech hero & conversion hierarchy exploration."}
                </p>
              </div>
              {/* Mobile Artboard */}
              <div className="sm:col-span-4 p-3 rounded-lg bg-[#0F172A] dark:bg-[#090D16] border border-slate-700 text-white space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-nums text-[10px] font-semibold text-blue-400">
                    Mobile · 390px
                  </span>
                  <span className="w-4 h-0.5 rounded-full bg-slate-600" />
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  Touch-friendly responsive adaptation &amp; thumb-zone actions.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
