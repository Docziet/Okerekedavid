import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Code2, Cpu, Database, Figma, Terminal } from "lucide-react";
import { ASSETS, PROFILE, TESTIMONIALS } from "../data/portfolioData";
import type { EditableProfileData, TestimonialItem } from "../types/portfolio";
import type { AdminEditTarget } from "./admin/adminTypes";
import { CardAdminActions, SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import { DoMonogram } from "./brand/BrandLogo";
import { BRAND_TOKENS } from "../styles/brandTokens";

interface AboutSectionProps {
  profileData: EditableProfileData;
  testimonials?: TestimonialItem[];
  isAdmin?: boolean;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onDeleteTestimonial?: (id: string) => Promise<void>;
}

const JOURNEY_STAGES = [
  {
    id: "cs",
    step: "01",
    title: "Computer Science",
    subtitle: "FUTA B.Tech · 4.32 / 5.00 CGPA",
    icon: Database,
    focus:
      "Data structures, algorithms, operating systems, databases, software engineering fundamentals, and four-time Dean's List academic rigor.",
    proof:
      "B.Tech Computer Science (Second Class Upper, 2024) + B.Tech Lassa Fever Outbreak Alert System group research project.",
    bridge:
      "Built the analytical and systems thinking needed to understand how real software fails and scales.",
  },
  {
    id: "ux",
    step: "02",
    title: "UI/UX & Product Design",
    subtitle: "Figma · Wireframing · Flows",
    icon: Figma,
    focus:
      "User research, information architecture, desktop & mobile responsive wireframing, accessibility clarity, and design-system restraint.",
    proof:
      "Axia Africa Product Design & UX (2025), DreamFund, Brainbench Redesign, Airbnb & PiggyVest UX studies, and directly training 7 Brainbench learners in UI/UX.",
    bridge:
      "Ensures every engineering build starts from user empathy and clear task flows rather than code-first complexity.",
  },
  {
    id: "frontend",
    step: "03",
    title: "Frontend Development",
    subtitle: "React · TypeScript · Tailwind",
    icon: Code2,
    focus:
      "Translating Figma interfaces into production React, TypeScript, Next.js, and Tailwind CSS applications with smooth motion and responsive precision.",
    proof:
      "Kinplus Technologies & 3MTT Software Dev Instructor (50+ developers trained, 170+ 3MTT students managed), plus shipped interfaces for Jambyte, BizMIO, and Dwellingly.",
    bridge:
      "Turns visual product strategy into fast, testable, user-facing software products.",
  },
  {
    id: "python-ai",
    step: "04",
    title: "Python & Applied AI",
    subtitle: "FastAPI · LLM Integration",
    icon: Terminal,
    focus:
      "Python backend services, PostgreSQL data models, structured prompting, multi-provider LLM routing (Gemini, Groq, OpenRouter), and guardrails.",
    proof:
      "Jambyte study analytics & AI tutoring direction, Datamesolution Finance AI categorization, SkillPath AI architecture, and Udacity/ALX ML coursework.",
    bridge:
      "Connects clean frontend product design directly to intelligent workflows and real data stores.",
  },
  {
    id: "ai-eng",
    step: "05",
    title: "AI Engineering",
    subtitle: "M.Tech IT · Multi-Agent Systems",
    icon: Cpu,
    focus:
      "Designing multi-agent architectures, retrieval/decision loops, empirical system evaluation, and dependable intelligent infrastructure.",
    proof:
      "M.Tech Information Technology research at FUTA modeling FIPA-compliant SPADE multi-agent precision crop optimization in Southwestern Nigeria.",
    bridge:
      "Synthesizes software architecture, product usability, and intelligent decision systems into resilient real-world solutions.",
  },
];

export default function AboutSection({
  profileData,
  testimonials = TESTIMONIALS,
  isAdmin = false,
  onOpenAdmin,
  onDeleteTestimonial,
}: AboutSectionProps) {
  const [activeStageId, setActiveStageId] = useState<string>("frontend");
  const activeStage =
    JOURNEY_STAGES.find((s) => s.id === activeStageId) || JOURNEY_STAGES[0];
  const activeIndex = JOURNEY_STAGES.findIndex((s) => s.id === activeStage.id);
  const workQuote = profileData.faithQuotes?.work || PROFILE.faithQuotes.work;
  const figureCaption =
    profileData.aboutFigureCaption ||
    "Fig. 02 — Leading Datamesolution Technologies while advancing frontend engineering and applied AI research.";
  const positioningNote =
    profileData.aboutPositioningNote ||
    "My immediate professional entry point is Frontend & Product Engineering—shipping clean, responsive React and TypeScript interfaces informed by Figma UX discipline. In parallel, I am building toward AI Engineering and predictive data systems through Jambyte, Datamesolution Finance, Python training, and M.Tech research.";

  return (
    <section
      id="about"
      className="relative py-22 lg:py-28 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E1A] overflow-hidden"
    >
      <CreativeBackground variant="paper-monograph" />

      <div className="relative max-w-[1240px] mx-auto px-6 space-y-20">
        {/* Top Asymmetric Editorial Monograph Spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative Monograph Column (7 cols) */}
          <motion.div
            className="lg:col-span-7 space-y-7"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400">
                01. Profile &amp; Philosophy
              </p>
              {isAdmin && onOpenAdmin && (
                <SectionAdminBar
                  label="Atelier: Profile & Quotes"
                  onEdit={() => onOpenAdmin({ tab: "profile", subTab: "hero-about" })}
                  onAdd={() => onOpenAdmin({ tab: "career", subTab: "testimonials" })}
                  addLabel="Testimonials"
                />
              )}
            </div>

            <h2
              className="font-display text-xl md:text-[1.75rem] font-bold tracking-tight text-[#0B1120] dark:text-white leading-[1.16]"
              style={{ textWrap: "balance" }}
            >
              A product-minded builder bridging user empathy, frontend craft, and applied AI.
            </h2>

            <div className="space-y-4 text-[14.5px] text-[#475569] dark:text-slate-300 leading-relaxed max-w-[66ch]">
              <p>{profileData.bioPrimary}</p>
              <p>{profileData.bioSecondary}</p>
            </div>

            {/* Editorial Pull-Quote (Clean hairlines top & bottom, zero thick left bar) */}
            <blockquote className="py-6 border-y border-slate-200 dark:border-slate-800">
              <p className="font-display text-base md:text-lg italic text-[#0B1120] dark:text-slate-100 leading-relaxed">
                &ldquo;{workQuote.text}&rdquo;
              </p>
              <footer className="mt-2.5 text-xs font-mono-nums text-[#475569] dark:text-slate-400">
                {workQuote.reference} · Guiding Principle in Work &amp; Stewardship
              </footer>
            </blockquote>

            {/* Candid Positioning Block rendered cleanly with whitespace & hairline */}
            <div className="space-y-1.5 pt-1">
              <div className="font-mono-nums text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                Candid Engineering Positioning
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#475569] dark:text-slate-300 max-w-[66ch]">
                {positioningNote}
              </p>
            </div>
          </motion.div>

          {/* Right Overlapping Editorial Photo Plate (5 cols) */}
          <motion.div
            className="lg:col-span-5 space-y-4 lg:sticky lg:top-24"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-[4/4.5] shadow-md">
              <img
                src={ASSETS.portraitDatame}
                alt="Okereke David Chidozie wearing Datamesolution shirt"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#050914]/85 via-transparent to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-5 text-white space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-nums text-[10px] tracking-wider uppercase text-sky-300">
                    Founder · Educator · Researcher
                  </span>
                  <DoMonogram tone="white" className="h-4 w-auto opacity-85 shrink-0" />
                </div>
                <p className="text-xs text-slate-200 leading-snug">
                  {figureCaption}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Interactive 5-Stage Interdisciplinary Progression Map */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pt-12 border-t border-slate-200 dark:border-slate-800 space-y-7"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono-nums text-xs font-semibold tracking-wider text-[#1D4ED8] dark:text-blue-400">
                Interdisciplinary Progression · Interactive Map
              </p>
              <h3 className="font-display text-lg md:text-xl font-bold text-[#0B1120] dark:text-white">
                How Computer Science, UI/UX, Frontend &amp; Applied AI reinforce one another.
              </h3>
            </div>
            <span className="font-mono-nums text-xs text-[#475569] dark:text-slate-400">
              Select stage 01–05 to inspect verified proof
            </span>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-6 left-10 right-10 h-[2px] bg-slate-200 dark:bg-slate-800"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-6 left-10 h-[2px] transition-all duration-300"
              style={{
                width: `calc(${(activeIndex / (JOURNEY_STAGES.length - 1)) * 100}% - 40px)`,
                background: BRAND_TOKENS.gradients.accentUnderline,
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 relative z-10">
              {JOURNEY_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const isActive = stage.id === activeStage.id;
                const isCompleted = idx <= activeIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStageId(stage.id)}
                    className={`relative text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isActive
                        ? "border-[#1D4ED8] dark:border-blue-500 bg-[#F4F6FB] dark:bg-[#10192E] shadow-sm"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border text-xs font-mono-nums font-bold transition-colors ${
                          isActive
                            ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                            : isCompleted
                              ? "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-[#1D4ED8] dark:text-blue-400"
                              : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-[#475569] dark:text-slate-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="font-mono-nums text-[11px] font-semibold text-[#475569] dark:text-slate-400">
                        {stage.step}
                      </span>
                    </div>

                    <div>
                      <div className="font-display font-bold text-sm text-[#0B1120] dark:text-white flex items-center justify-between gap-1">
                        <span>{stage.title}</span>
                        {idx < JOURNEY_STAGES.length - 1 && (
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden sm:inline lg:hidden" />
                        )}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-slate-400 mt-0.5">
                        {stage.subtitle}
                      </div>
                    </div>

                    {isActive && (
                      <motion.span
                        layoutId="about-stage-indicator"
                        className="absolute bottom-0 inset-x-4 h-[2px] bg-[#1D4ED8] dark:bg-blue-400 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Stage Detail Transition */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/80 dark:bg-[#0B1222] text-xs leading-relaxed"
            >
              <div className="space-y-1">
                <div className="font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
                  Stage {activeStage.step} · Technical Foundations
                </div>
                <p className="text-[#475569] dark:text-slate-300">{activeStage.focus}</p>
              </div>
              <div className="space-y-1">
                <div className="font-mono-nums font-semibold text-[#0B1120] dark:text-white">
                  Verified Work &amp; Credentials
                </div>
                <p className="text-[#475569] dark:text-slate-300">{activeStage.proof}</p>
              </div>
              <div className="space-y-1">
                <div className="font-mono-nums font-semibold text-emerald-700 dark:text-emerald-400">
                  Bridge to Next Capability
                </div>
                <p className="text-[#475569] dark:text-slate-300">{activeStage.bridge}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Perspectives from Collaborators & Learners (Clean Hairline Columns, No Cloned Boxes) */}
        {testimonials.length > 0 && (
          <div className="pt-12 border-t border-slate-200 dark:border-slate-800 space-y-6">
            <h3 className="font-display text-base font-bold text-[#0B1120] dark:text-white">
              Perspectives from Collaborators &amp; Learners
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
              {testimonials.map((t, idx) => (
                <div
                  key={t.id || t.name}
                  className={`flex flex-col justify-between gap-4 ${
                    idx > 0 ? "pt-6 md:pt-0 md:pl-8" : ""
                  }`}
                >
                  <div className="space-y-2.5">
                    {isAdmin && (
                      <div className="flex justify-end">
                        <CardAdminActions
                          itemName={t.name}
                          onEdit={() =>
                            onOpenAdmin?.({
                              tab: "career",
                              subTab: "testimonials",
                              itemId: t.id,
                            })
                          }
                          onDelete={
                            onDeleteTestimonial && t.id
                              ? () => onDeleteTestimonial(t.id)
                              : undefined
                          }
                        />
                      </div>
                    )}
                    <p className="text-[13px] leading-relaxed text-[#475569] dark:text-slate-300">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0B1120] dark:text-white truncate">
                        {t.name}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-slate-400 truncate">
                        {t.role} · {t.organization}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
