import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  MapPin,
  MessageSquare,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
} from "lucide-react";
import heroTechnicalMatrix from "../assets/images/hero_technical_matrix_1796389900603.jpg";
import {
  ASSETS,
  DEFAULT_EDITABLE_PROFILE,
  PROFILE,
} from "../data/portfolioData";
import { sanitizeSafeImageSrc } from "../lib/urlSafety";
import { normalizePortraitImages } from "../utils/portraitHelpers";
import type {
  EditableProfileData,
  PortfolioPortraitItem,
  ProjectCaseStudy,
} from "../types/portfolio";
import type { AdminEditTarget } from "./admin/adminTypes";
import { SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import AnimatedCounter from "./AnimatedCounter";
import {
  KineticHeadline,
  MagneticWrap,
  MorphingRoleTicker,
  TiltStage,
} from "./motion/MotionPrimitives";
import { DoMonogram } from "./brand/BrandLogo";
import { BRAND_TOKENS } from "../styles/brandTokens";

interface HeroProps {
  theme: "light" | "dark";
  profileData: EditableProfileData;
  projects?: ProjectCaseStudy[];
  isAdmin?: boolean;
  onToggleTheme: () => void;
  onOpenCV: () => void;
  onOpenRecruiter: () => void;
  onOpenAskDavid: () => void;
  onOpenAdmin?: (target?: AdminEditTarget) => void;
}

const DEFAULT_PORTRAITS: PortfolioPortraitItem[] =
  DEFAULT_EDITABLE_PROFILE.portraitImages || [
    {
      id: "executive",
      label: "Technologist",
      src: ASSETS.portraitSuit,
      caption: "Okereke David Chidozie · Software, Product & AI",
    },
    {
      id: "founder",
      label: "Founder",
      src: ASSETS.portraitDatame,
      caption: "Founder & CEO, Datamesolution Technologies",
    },
    {
      id: "heritage",
      label: "Heritage",
      src: ASSETS.portraitIgboSeated,
      caption: "Grounded in Nigerian roots & servant leadership",
    },
  ];

const BANNER_SLIDES = [
  {
    id: "obsidian-cobalt",
    src: ASSETS.portraitFullSuit,
    alt: "Okereke David Chidozie in formal suit",
    objectPos: "object-[center_20%]",
    scrimClass:
      "bg-gradient-to-r from-[#050914]/95 via-[#0B1730]/85 to-[#050914]/70",
    patternClass: "bg-tech-grid opacity-45",
    accentLine: "from-blue-500 via-sky-400 to-transparent",
  },
  {
    id: "datame-slate",
    src: ASSETS.portraitDatame,
    alt: "Okereke David Chidozie · Datamesolution leadership",
    objectPos: "object-[center_22%]",
    scrimClass:
      "bg-gradient-to-r from-[#07111E]/95 via-[#0F263B]/84 to-[#07111E]/70",
    patternClass: "bg-tech-dots opacity-40",
    accentLine: "from-sky-400 via-blue-500 to-transparent",
  },
  {
    id: "heritage-emerald",
    src: ASSETS.portraitIgboStanding,
    alt: "Okereke David Chidozie in Igbo traditional attire",
    objectPos: "object-[center_18%]",
    scrimClass:
      "bg-gradient-to-r from-[#061310]/95 via-[#0B251E]/84 to-[#06090F]/70",
    patternClass: "bg-tech-grid opacity-35",
    accentLine: "from-emerald-400 via-teal-400 to-transparent",
  },
  {
    id: "studio-indigo",
    src: ASSETS.portraitCasual,
    alt: "Okereke David Chidozie studio portrait",
    objectPos: "object-[center_20%]",
    scrimClass:
      "bg-gradient-to-r from-[#090B18]/95 via-[#171C3B]/82 to-[#090B18]/70",
    patternClass: "bg-tech-dots opacity-45",
    accentLine: "from-violet-400 via-blue-400 to-transparent",
  },
];

const IDENTITY_ROLES = [
  "Frontend & Product Engineer",
  "Emerging AI Systems Builder",
  "UI / UX Interface Architect",
  "Technology Educator & Founder",
];

const TECH_STACK = [
  {
    id: "react",
    name: "React & TypeScript",
    role: "Component UI Architecture",
    symbol: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75">
        <circle cx="12" cy="12" r="2.1" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    id: "tailwind",
    name: "Tailwind & Motion",
    role: "Design Systems & Animation",
    symbol: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M4 10c1.5-3 3.5-4.5 6-4.5 3.5 0 4.5 3 7 3.5 1.5.3 2.7-.2 3.5-1.5-1.5 3-3.5 4.5-6 4.5-3.5 0-4.5-3-7-3.5-1.5-.3-2.7.2-3.5 1.5Z" />
        <path d="M2 16.5c1.5-3 3.5-4.5 6-4.5 3.5 0 4.5 3 7 3.5 1.5.3 2.7-.2 3.5-1.5-1.5 3-3.5 4.5-6 4.5-3.5 0-4.5-3-7-3.5-1.5-.3-2.7.2-3.5 1.5Z" />
      </svg>
    ),
  },
  {
    id: "figma",
    name: "Figma UI / UX",
    role: "Prototyping & User Flows",
    symbol: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M9 3h3v6H9a3 3 0 1 1 0-6Z" />
        <path d="M12 3h3a3 3 0 1 1 0 6h-3V3Z" />
        <path d="M9 9h3v6H9a3 3 0 1 1 0-6Z" />
        <path d="M9 15h3v3a3 3 0 1 1-3-3Z" />
        <circle cx="15" cy="12" r="3" />
      </svg>
    ),
  },
  {
    id: "python",
    name: "Python & FastAPI",
    role: "Data & Agent Backends",
    symbol: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M12 3c-3 0-4.5 1.3-4.5 3.5V9h5v1.5H6.5C4.5 10.5 3 12 3 14.5S4.5 18.5 6.5 18.5H8v-2.2c0-1.8 1.4-3.3 3.3-3.3h4.2c1.4 0 2.5-1.1 2.5-2.5V6.5C18 4.3 15 3 12 3Z" />
        <path d="M12 21c3 0 4.5-1.3 4.5-3.5V15h-5v-1.5h6c2 0 3.5-1.5 3.5-4s-1.5-4-3.5-4H16v2.2c0 1.8-1.4 3.3-3.3 3.3H8.5C7.1 11 6 12.1 6 13.5v4C6 19.7 9 21 12 21Z" />
      </svg>
    ),
  },
  {
    id: "ai",
    name: "Applied AI & MAS",
    role: "Gemini · Groq · SPADE",
    symbol: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75">
        <circle cx="12" cy="5" r="2.2" />
        <circle cx="5.5" cy="17" r="2.2" />
        <circle cx="18.5" cy="17" r="2.2" />
        <circle cx="12" cy="13" r="1.8" fill="currentColor" />
        <path d="M12 7.2v4M10.4 14l-3.2 2M13.6 14l3.2 2M7.7 17h8.6" />
      </svg>
    ),
  },
];

const TOPOLOGY_NODES = [
  {
    id: "ux",
    label: "UI / UX Design",
    sub: "Figma · Flows",
    x: 14,
    y: 22,
    cx: 65,
    stroke: "#38BDF8",
    note: "User research, responsive layout grids & frictionless workflows.",
  },
  {
    id: "fe",
    label: "Frontend Eng.",
    sub: "React · TypeScript",
    x: 14,
    y: 102,
    cx: 65,
    stroke: "#3B82F6",
    note: "Accessible components, Framer Motion choreography & Tailwind systems.",
  },
  {
    id: "core",
    label: "Product Core",
    sub: "Human Utility",
    x: 132,
    y: 62,
    cx: 180,
    stroke: "#60A5FA",
    note: "Every technical stack serves everyday Nigerian & global user utility.",
  },
  {
    id: "api",
    label: "Python & APIs",
    sub: "FastAPI · Data",
    x: 244,
    y: 22,
    cx: 295,
    stroke: "#38BDF8",
    note: "Reliable REST services, Firestore/PostgreSQL schemas & ledger integrity.",
  },
  {
    id: "ai",
    label: "Applied AI",
    sub: "LLMs · SPADE MAS",
    x: 244,
    y: 102,
    cx: 295,
    stroke: "#10B981",
    note: "Grounded Gemini/Groq study/finance copilots & FUTA FIPA multi-agent systems.",
  },
];

function formatPortfolioName(rawName: string): string {
  const trimmed = (rawName || "").trim();
  if (
    !trimmed ||
    trimmed === "Okereke David C." ||
    trimmed === "Okereke David"
  ) {
    return "Okereke David Chidozie";
  }
  return trimmed;
}

function parseAvailabilityRoles(rawAvailability: string): string[] {
  const legacyDefault =
    "Open to Frontend / Software Engineering Internships & Applied AI Collaborations";
  const cleaned = (rawAvailability || "").trim();
  if (!cleaned || cleaned === legacyDefault) {
    return [
      "Frontend & Software Engineering Internships",
      "AI Engineering Internships & Collaborations",
      "Technology Education Opportunities",
    ];
  }
  const withoutPrefix = cleaned.replace(/^open\s+to\s+/i, "");
  return withoutPrefix
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function Hero({
  theme,
  profileData,
  projects = [],
  isAdmin = false,
  onToggleTheme,
  onOpenCV,
  onOpenRecruiter,
  onOpenAskDavid,
  onOpenAdmin,
}: HeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedPortrait, setSelectedPortrait] = useState(0);
  const [portraitPaused, setPortraitPaused] = useState(false);
  const [visualMode, setVisualMode] = useState<"portrait" | "architecture">("portrait");
  const [activeTopoId, setActiveTopoId] = useState("core");
  const [bannerSlide, setBannerSlide] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [brokenPortraitSrcs, setBrokenPortraitSrcs] = useState<string[]>([]);

  const portraits = useMemo(() => {
    const normalized = normalizePortraitImages(
      profileData.portraitImages,
      DEFAULT_PORTRAITS
    );
    const working = normalized.filter(
      (item) =>
        Boolean(sanitizeSafeImageSrc(item.src)) &&
        !brokenPortraitSrcs.includes(item.src)
    );
    return working.length > 0 ? working : DEFAULT_PORTRAITS;
  }, [profileData.portraitImages, brokenPortraitSrcs]);

  const safePortraitIdx =
    selectedPortrait >= portraits.length ? 0 : selectedPortrait;
  const currentPortrait = portraits[safePortraitIdx];
  const portraitTransitionMs = Math.min(
    30000,
    Math.max(2000, (profileData.portraitTransitionSeconds || 5) * 1000)
  );

  const currentBanner = BANNER_SLIDES[bannerSlide];
  const activeTopoNode =
    TOPOLOGY_NODES.find((n) => n.id === activeTopoId) || TOPOLOGY_NODES[2];
  const displayName =
    profileData.shortName?.trim() || formatPortfolioName(profileData.fullName);
  const openToRoles = parseAvailabilityRoles(profileData.availability);
  const careerTracks =
    profileData.careerTracks && profileData.careerTracks.length > 0
      ? profileData.careerTracks
      : PROFILE.careerTracks;
  const verifiedMetrics =
    profileData.verifiedMetrics && profileData.verifiedMetrics.length > 0
      ? profileData.verifiedMetrics
      : PROFILE.verifiedMetrics;

  const marqueeLabels =
    projects.length > 0
      ? [
          ...projects.slice(0, 6).map((p) =>
            p.status === "Live" ? `${p.title} (Live)` : p.title
          ),
          "UX Case Studies & FUTA M.Tech Research",
        ]
      : [
          "Jambyte (Live)",
          "Datamesolution .com & .ng",
          "Datamesolution Finance",
          "BizMIO",
          "Dwellingly",
          "MentorGrid",
          "UX Case Studies & FUTA M.Tech Research",
        ];

  useEffect(() => {
    if (bannerPaused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setBannerSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [bannerPaused, shouldReduceMotion]);

  useEffect(() => {
    if (
      portraitPaused ||
      shouldReduceMotion ||
      visualMode !== "portrait" ||
      portraits.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSelectedPortrait((prev) => (prev + 1) % portraits.length);
    }, portraitTransitionMs);
    return () => window.clearInterval(timer);
  }, [portraitPaused, shouldReduceMotion, visualMode, portraits.length, portraitTransitionMs]);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/90 bg-[#F4F6FB] dark:bg-[#050914]"
    >
      <CreativeBackground variant="hero-architectural" />

      <div className="relative max-w-[1240px] mx-auto px-6 pt-6 pb-14 lg:pt-8 lg:pb-16">
        {/* Sliding Portrait & Multi-Style Background Availability Banner */}
        <div
          onMouseEnter={() => setBannerPaused(true)}
          onMouseLeave={() => setBannerPaused(false)}
          className="relative overflow-hidden rounded-2xl border border-slate-300/80 dark:border-slate-700/80 bg-[#050914] mb-8 shadow-sm"
        >
          <div
            aria-hidden="true"
            className={`relative z-20 h-[2px] w-full bg-gradient-to-r ${currentBanner.accentLine} transition-all duration-500`}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentBanner.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <img
                src={currentBanner.src}
                alt={currentBanner.alt}
                referrerPolicy="no-referrer"
                className={`absolute right-0 top-0 h-full w-full sm:w-[68%] lg:w-[56%] object-cover ${currentBanner.objectPos} opacity-70 scale-[1.03]`}
              />
              <div className={`absolute inset-0 ${currentBanner.scrimClass}`} />
              <div className={`absolute inset-0 ${currentBanner.patternClass}`} />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 px-4 py-3.5 sm:px-6 text-xs text-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-white/10">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white shrink-0">
                <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>{profileData.location}</span>
              </span>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div
                  className="hidden sm:flex items-center gap-1.5 mr-1 px-2 py-1 rounded-lg bg-black/35 border border-white/10 backdrop-blur-sm"
                  aria-label="Background slide controls"
                >
                  {BANNER_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setBannerSlide(idx)}
                      aria-label={`Show banner style ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        bannerSlide === idx
                          ? "w-4 bg-sky-400"
                          : "w-1.5 bg-white/35 hover:bg-white/65"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onOpenRecruiter}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Briefcase className="w-3.5 h-3.5 text-sky-400" />
                  <span>Recruiter View</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-300" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-sky-300" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono-nums text-[10px] font-bold uppercase tracking-wider text-emerald-300 border-b-2 border-emerald-400/80 pb-0.5 shrink-0">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Open to</span>
              </span>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-100 font-medium leading-snug">
                {openToRoles.map((role, idx) => (
                  <span key={role} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <svg
                        viewBox="0 0 12 12"
                        className="w-2.5 h-2.5 text-sky-400 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5Z"
                          fill="currentColor"
                        />
                      </svg>
                    )}
                    <span>{role}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Split-Screen Architectural Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Expressive Typography & Engineering Stack Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div>
              {isAdmin && onOpenAdmin && (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <SectionAdminBar
                    label="Workspace Active"
                    onEdit={() => onOpenAdmin({ tab: "profile", subTab: "hero-about" })}
                    onAdd={() => onOpenAdmin({ tab: "overview", subTab: "visibility" })}
                    addLabel="Section Visibility & Workspace"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-nums text-xs font-semibold tracking-wide text-[#1D4ED8] dark:text-blue-400 mb-4">
                <DoMonogram
                  tone={theme === "dark" ? "dark" : "light"}
                  className="h-4.5 w-auto shrink-0"
                  title="DO Brand Symbol"
                />
                <span>{displayName}</span>
                <span aria-hidden="true" className="text-slate-400">/</span>
                <MorphingRoleTicker
                  roles={IDENTITY_ROLES}
                  className="text-[#0B1120] dark:text-sky-300"
                />
              </div>

              <KineticHeadline
                text={profileData.tagline}
                highlightWords={["intersection", "software", "products", "intelligence"]}
                className="font-display font-bold tracking-tight text-[#0B1120] dark:text-white leading-[1.08] mb-5 text-[clamp(1.75rem,3.05vw,2.75rem)]"
              />

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 }}
                className="text-[14px] md:text-[15px] text-[#475569] dark:text-slate-300 leading-relaxed max-w-[64ch] mb-7"
              >
                I&apos;m{" "}
                <strong className="font-semibold text-[#0B1120] dark:text-white">
                  {displayName}
                </strong>{" "}
                — {profileData.subheadline}
              </motion.p>

              {/* Magnetic Primary & Secondary Calls to Action */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.34 }}
                className="flex flex-wrap items-center gap-3 mb-8"
              >
                <MagneticWrap>
                  <a
                    href="#projects"
                    className="group inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] shadow-sm"
                  >
                    <span>Explore Live Work</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </a>
                </MagneticWrap>

                <MagneticWrap strength={0.12}>
                  <button
                    type="button"
                    onClick={onOpenAskDavid}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B1120] dark:text-slate-100 bg-white dark:bg-[#0B1222] border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <MessageSquare className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                    <span>Ask David&apos;s AI</span>
                  </button>
                </MagneticWrap>

                <button
                  type="button"
                  onClick={onOpenCV}
                  className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-[#475569] dark:text-slate-200 hover:text-[#0B1120] dark:hover:text-white underline underline-offset-4 decoration-slate-300 dark:decoration-slate-700 cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <FileText className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                  <span>Visual &amp; ATS CV</span>
                </button>
              </motion.div>

              {/* Engineering & AI Discipline Symbols Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 mb-6">
                {TECH_STACK.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.38 + idx * 0.04 }}
                    className="group p-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#0B1222]/90 hover:border-[#1D4ED8]/60 dark:hover:border-blue-500/60 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div className="flex items-center gap-2 text-[#1D4ED8] dark:text-blue-400 mb-0.5">
                      <span className="shrink-0">{item.symbol}</span>
                      <span className="text-[11px] font-semibold text-[#0B1120] dark:text-white">
                        {item.name}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#475569] dark:text-slate-400 leading-snug">
                      {item.role}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Dual Career Positioning Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-slate-200 dark:border-slate-800">
              {careerTracks.map((track) => (
                <div key={track.id || track.label} className="space-y-1">
                  <p className="font-mono-nums text-[11px] font-semibold tracking-wide text-[#1D4ED8] dark:text-blue-400">
                    {track.label}
                  </p>
                  <h2 className="font-display text-sm font-semibold text-[#0B1120] dark:text-white">
                    {track.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                    {track.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Layered 3D-Tilt AI Stage + Portrait Experience (5 cols) */}
          <motion.div
            className="lg:col-span-5 flex flex-col"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltStage
              maxTilt={4}
              glowColor="rgba(56, 189, 248, 0.18)"
              className="relative flex-1 flex flex-col rounded-2xl border border-slate-300/80 dark:border-slate-800 bg-[#080E1D] overflow-hidden shadow-lg min-h-[440px] lg:min-h-[540px]"
            >
              {/* AI Neural Matrix Backdrop */}
              <img
                src={heroTechnicalMatrix}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070C18]/75 via-transparent to-[#050914]/95"
              />

              {/* Subtle Top Brand Gradient Accent Rule */}
              <div
                aria-hidden="true"
                className="relative z-10 h-[2px] w-full"
                style={{ background: BRAND_TOKENS.gradients.accentUnderline }}
              />

              {/* Top Interactive Visual Mode Bar */}
              <div className="relative z-10 flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-black/40 backdrop-blur-md text-xs text-slate-200">
                <span className="inline-flex items-center gap-2 font-mono-nums text-[11px] text-sky-300 truncate">
                  <DoMonogram tone="white" className="h-3.5 w-auto shrink-0 opacity-90" />
                  <span className="truncate">
                    {visualMode === "portrait"
                      ? "Identity & Leadership"
                      : "Engineering & AI Topology"}
                  </span>
                </span>

                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/10 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setVisualMode("portrait")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      visualMode === "portrait"
                        ? "bg-white text-[#0B1120]"
                        : "text-slate-200 hover:text-white"
                    }`}
                  >
                    <UserIcon className="w-3 h-3" />
                    <span>Portrait</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode("architecture")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      visualMode === "architecture"
                        ? "bg-white text-[#0B1120]"
                        : "text-slate-200 hover:text-white"
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>Systems Map</span>
                  </button>
                </div>
              </div>

              {visualMode === "portrait" ? (
                <div
                  className="relative flex-1 min-h-[360px] overflow-hidden"
                  onMouseEnter={() => setPortraitPaused(true)}
                  onMouseLeave={() => setPortraitPaused(false)}
                  onFocus={() => setPortraitPaused(true)}
                  onBlur={() => setPortraitPaused(false)}
                >
                  <AnimatePresence mode="sync">
                    <motion.img
                      key={currentPortrait.id || currentPortrait.src}
                      src={currentPortrait.src}
                      alt={currentPortrait.caption || currentPortrait.label}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        setBrokenPortraitSrcs((prev) =>
                          prev.includes(currentPortrait.src)
                            ? prev
                            : [...prev, currentPortrait.src]
                        );
                      }}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 1.05 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.99 }
                      }
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  </AnimatePresence>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/92 via-[#050914]/20 to-transparent"
                  />

                  {portraits.length > 1 && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPortrait(
                            (safePortraitIdx - 1 + portraits.length) %
                              portraits.length
                          )
                        }
                        aria-label="Previous portrait"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-black/55 hover:bg-black/75 border border-white/15 text-white backdrop-blur-md transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPortrait(
                            (safePortraitIdx + 1) % portraits.length
                          )
                        }
                        aria-label="Next portrait"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-black/55 hover:bg-black/75 border border-white/15 text-white backdrop-blur-md transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="absolute bottom-0 inset-x-0 p-5 text-white space-y-3 z-10">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={`${safePortraitIdx}-${currentPortrait.id || currentPortrait.src}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.3 }}
                        className="text-xs text-slate-200 font-medium"
                      >
                        {currentPortrait.caption}
                      </motion.p>
                    </AnimatePresence>

                    <div className="flex flex-wrap items-center gap-1.5 p-1 bg-black/55 backdrop-blur-md rounded-lg w-fit max-w-full border border-white/15">
                      {portraits.map((item, idx) => (
                        <button
                          key={item.id || idx}
                          type="button"
                          onClick={() => setSelectedPortrait(idx)}
                          className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            safePortraitIdx === idx
                              ? "text-[#0B1120]"
                              : "text-slate-200 hover:text-white"
                          }`}
                        >
                          {safePortraitIdx === idx && (
                            <motion.span
                              layoutId="hero-portrait-pill"
                              transition={{ type: "spring", stiffness: 360, damping: 28 }}
                              className="absolute inset-0 rounded-md bg-white"
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Interactive AI & Product Engineering Vector Topology */
                <div className="relative z-10 flex-1 p-5 flex flex-col justify-between text-white">
                  <div className="space-y-1">
                    <div className="font-mono-nums text-[11px] text-sky-300">
                      Interactive Multidisciplinary Graph · Click Node
                    </div>
                    <h3 className="font-display text-[15px] font-bold leading-snug">
                      Connecting Product Craft, Responsive Interfaces &amp; Grounded AI
                    </h3>
                  </div>

                  <div className="my-3 p-4 rounded-xl bg-black/50 border border-white/15 backdrop-blur-md space-y-3">
                    <svg
                      viewBox="0 0 360 170"
                      className="w-full h-auto"
                      aria-label="Interactive systems topology connecting Design, Frontend, Backend, and AI"
                    >
                      <defs>
                        <linearGradient id="signalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
                          <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.95" />
                        </linearGradient>
                      </defs>

                      <motion.path
                        d="M 65 45 C 125 45, 130 85, 180 85 C 230 85, 240 45, 295 45"
                        fill="none"
                        stroke="url(#signalGrad)"
                        strokeWidth="1.6"
                        strokeDasharray="4 4"
                        initial={{ pathLength: 0.4 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9 }}
                      />
                      <motion.path
                        d="M 65 125 C 125 125, 130 85, 180 85 C 230 85, 240 125, 295 125"
                        fill="none"
                        stroke="rgba(148,163,184,0.5)"
                        strokeWidth="1.5"
                        initial={{ pathLength: 0.4 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, delay: 0.1 }}
                      />

                      {TOPOLOGY_NODES.map((node) => {
                        const selected = node.id === activeTopoId;
                        const isCore = node.id === "core";
                        return (
                          <g
                            key={node.id}
                            onClick={() => setActiveTopoId(node.id)}
                            className="cursor-pointer"
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setActiveTopoId(node.id);
                              }
                            }}
                          >
                            <rect
                              x={node.x}
                              y={node.y}
                              width={isCore ? 96 : 102}
                              height={isCore ? 46 : 44}
                              rx={isCore ? 10 : 8}
                              fill={selected ? "#1E3A8A" : "#0F172A"}
                              stroke={selected ? "#93C5FD" : node.stroke}
                              strokeOpacity={selected ? 1 : 0.6}
                              strokeWidth={selected ? 1.8 : 1.1}
                            />
                            <text
                              x={node.cx}
                              y={node.y + 19}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize="10"
                              fontWeight={selected ? "700" : "600"}
                            >
                              {node.label}
                            </text>
                            <text
                              x={node.cx}
                              y={node.y + 33}
                              textAnchor="middle"
                              fill={selected ? "#BFDBFE" : "#94A3B8"}
                              fontSize="8"
                            >
                              {node.sub}
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    <div className="pt-2 border-t border-white/10 text-[11px] text-slate-200 leading-relaxed">
                      <span className="font-semibold text-sky-300">
                        {activeTopoNode.label}:{" "}
                      </span>
                      {activeTopoNode.note}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                      <div className="font-semibold text-white">Live Products</div>
                      <div>Jambyte · Datamesolution · BizMIO · Dwellingly</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                      <div className="font-semibold text-white">Brand Ethos</div>
                      <div className="text-sky-200/90">{BRAND_TOKENS.identity.statement}</div>
                    </div>
                  </div>
                </div>
              )}
            </TiltStage>
          </motion.div>
        </div>

        {/* Full-Width Verified Metrics Strip Below Split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
          {verifiedMetrics.map((metric) => (
            <div key={metric.id || metric.label} className="space-y-1">
              <div className="font-display font-mono-nums text-xl md:text-2xl font-bold text-[#0B1120] dark:text-white">
                <AnimatedCounter value={metric.value} />
              </div>
              <div className="text-sm font-semibold text-[#0B1120] dark:text-slate-200">
                {metric.label}
              </div>
              <div className="text-xs text-[#475569] dark:text-slate-400">
                {metric.context}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Editorial Marquee Divider */}
      <div className="marquee-pause border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] py-3 overflow-hidden">
        <div className="flex w-max animate-editorial-marquee text-xs font-medium tracking-wider text-[#475569] dark:text-slate-400 whitespace-nowrap">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-6 px-3">
              {marqueeLabels.map((label) => (
                <span key={`${idx}-${label}`} className="inline-flex items-center gap-6">
                  <span>{label}</span>
                  <span aria-hidden="true">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
