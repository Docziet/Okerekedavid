import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BRAND_TOKENS,
  type BrandLogoTone,
  type BrandLogoVariant,
} from "../../styles/brandTokens";

interface DoMonogramProps {
  tone?: BrandLogoTone | "app-icon";
  simplified?: boolean;
  className?: string;
  title?: string;
  animateReveal?: boolean;
}

/**
 * Shared exact vector geometry on viewBox 0 0 180 104.
 * Trace: D overhanging beak -> descending diagonal overpass -> circular O ring
 * -> ascending diagonal underpass -> D bottom -> flat vertical D stem.
 */
export const DO_MONOGRAM_PATHS = {
  // Underpassing O-top -> ascending diagonal -> D bottom-left corner -> D vertical left stem
  underpassAndStem:
    "M 12 36 L 28 36 L 28 78 L 43 78 C 58 78, 68 62, 82 46 C 97 28, 112 10, 132 10 L 132 26 C 116 26, 107 41, 92 58 C 76 76, 64 94, 45 94 L 12 94 Z",
  // Overpassing D top overhanging beak -> descending diagonal -> circular O loop
  overpassAndORing:
    "M 13 10 L 45 10 C 64 10, 76 28, 92 46 C 107 63, 116 78, 132 78 A 26 26 0 0 0 132 26 L 132 10 A 42 42 0 0 1 132 94 C 112 94, 97 76, 82 58 C 68 42, 58 26, 43 26 L 4 26 Z",
  // Subtle miter facet highlight line along D bottom-left corner (editorial depth on larger sizes)
  dCornerFacetLine: "M 12 94 L 28 78",
  // Underpass mask stroke along crossing segment to ensure clean negative-space gap
  crossingCutStrokePath: "M 63 23 C 77 38, 97 66, 111 81",
} as const;

/**
 * Pure vector reconstruction of the geometric DO monogram.
 * Reads unmistakably as "D" + "O" (flat vertical spine, top overhanging beak + gap,
 * circular O loop) and supports monochrome and high-legibility 16px/32px favicon mode.
 */
export function DoMonogram({
  tone = "dark",
  simplified = false,
  className = "h-8 w-auto",
  title = "DO Monogram",
  animateReveal = false,
}: DoMonogramProps) {
  const uid = useId().replace(/:/g, "");
  const shouldReduce = useReducedMotion();
  const isMonoBlack = tone === "black";
  const isMonoWhite = tone === "white";
  const isAppIcon = tone === "app-icon";

  const gradMainId = `do-grad-main-${uid}`;
  const gradAppId = `do-grad-app-${uid}`;
  const gradIconStrokeId = `do-grad-icon-stroke-${uid}`;
  const gradUnderShadowId = `do-grad-shadow-${uid}`;
  const underMaskId = `do-under-mask-${uid}`;

  const mainFill = isMonoBlack
    ? BRAND_TOKENS.colors.pureBlack
    : isMonoWhite
      ? BRAND_TOKENS.colors.pureWhite
      : isAppIcon
        ? `url(#${gradIconStrokeId})`
        : `url(#${gradMainId})`;

  const Wrapper = animateReveal && !shouldReduce ? motion.svg : "svg";
  const motionProps =
    animateReveal && !shouldReduce
      ? {
          initial: { opacity: 0, scale: 0.94 },
          animate: { opacity: 1, scale: 1 },
          transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] as const },
        }
      : {};

  return (
    <Wrapper
      viewBox={isAppIcon ? "0 0 180 180" : "0 0 180 104"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
      {...motionProps}
    >
      <defs>
        <linearGradient id={gradMainId} x1="4" y1="24" x2="174" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={tone === "light" ? "#0284C7" : "#00A3FF"} />
          <stop offset="46%" stopColor={tone === "light" ? "#1D4ED8" : "#2563EB"} />
          <stop offset="80%" stopColor={tone === "light" ? "#6D28D9" : "#7C3AED"} />
          <stop offset="100%" stopColor={tone === "light" ? "#7C3AED" : "#9333EA"} />
        </linearGradient>

        {/* Localized depth shading only around the diagonal underpass */}
        <linearGradient id={gradUnderShadowId} x1="56" y1="80" x2="118" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#050914" stopOpacity="0" />
          <stop offset="50%" stopColor="#050914" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#050914" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={gradAppId} x1="10" y1="8" x2="170" y2="172" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#070D24" />
          <stop offset="48%" stopColor="#122F84" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>

        <linearGradient id={gradIconStrokeId} x1="12" y1="52" x2="172" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>

        <mask id={underMaskId}>
          <rect x="-10" y="-10" width="200" height="124" fill="white" />
          <path
            d={DO_MONOGRAM_PATHS.crossingCutStrokePath}
            stroke="black"
            strokeWidth={simplified ? 25 : 22}
            strokeLinecap="round"
            fill="none"
          />
        </mask>
      </defs>

      {isAppIcon && (
        <rect
          x="6"
          y="6"
          width="168"
          height="168"
          rx="38"
          fill={`url(#${gradAppId})`}
          stroke="rgba(165, 196, 255, 0.34)"
          strokeWidth="2.5"
        />
      )}

      <g transform={isAppIcon ? "translate(18, 48) scale(0.8)" : undefined}>
        {/* Underpassing Ascending Ribbon + D Left Stem (seamless O top colour transition) */}
        <path
          d={DO_MONOGRAM_PATHS.underpassAndStem}
          fill={mainFill}
          mask={`url(#${underMaskId})`}
        />

        {/* Subtle underpass depth shadow right around crossing */}
        {!simplified && !isMonoBlack && !isMonoWhite && (
          <path
            d={DO_MONOGRAM_PATHS.underpassAndStem}
            fill={`url(#${gradUnderShadowId})`}
            mask={`url(#${underMaskId})`}
          />
        )}

        {/* Subtle geometric miter bevel accent on D bottom-left corner */}
        {!simplified && !isMonoBlack && !isMonoWhite && (
          <path
            d={DO_MONOGRAM_PATHS.dCornerFacetLine}
            stroke={isAppIcon ? "rgba(15, 35, 95, 0.38)" : "rgba(5, 9, 20, 0.28)"}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )}

        {/* Overpassing Foreground Ribbon (D top overhang -> crossover -> circular O) */}
        <path d={DO_MONOGRAM_PATHS.overpassAndORing} fill={mainFill} />
      </g>
    </Wrapper>
  );
}

/**
 * Pure vector geometric letterforms for DAVID (row 1: y=2..32) and OKEREKE (row 2: y=42..62),
 * both justified identically from x=2 to x=202 so SVGs never rely on external web fonts.
 */
export const WORDMARK_GLYPH_PATHS = {
  // Row 1: DAVID (x = 2..202, y = 2..32, stroke ~5.5)
  david: [
    // D (2..40)
    "M2 2 H24 C34 2 40 7.5 40 17 C40 26.5 34 32 24 32 H2 V2 Z M7.8 7.4 V26.6 H23.5 C30 26.6 34 23 34 17 C34 11 30 7.4 23.5 7.4 H7.8 Z",
    // A - open apex chevron without crossbar (48..88)
    "M48 32 L64.5 2 H71.5 L88 32 H81.6 L68 7.4 L54.4 32 H48 Z",
    // V (94..134)
    "M94 2 H100.4 L114 26.6 L127.6 2 H134 L117.5 32 H110.5 L94 2 Z",
    // I (145..151)
    "M145 2 H151.2 V32 H145 V2 Z",
    // D (164..202)
    "M164 2 H186 C196 2 202 7.5 202 17 C202 26.5 196 32 186 32 H164 V2 Z M169.8 7.4 V26.6 H185.5 C192 26.6 196 23 196 17 C196 11 192 7.4 185.5 7.4 H169.8 Z",
  ],
  // Row 2: OKEREKE (x = 2..202, y = 42..62, width=24.5, gap=4.75, stroke ~3.4)
  okereke: [
    // O (2..26.5)
    "M9.5 42 H19 C23.5 42 26.5 45 26.5 49.5 V54.5 C26.5 59 23.5 62 19 62 H9.5 C5 62 2 59 2 54.5 V49.5 C2 45 5 42 9.5 42 Z M9.8 45.4 C7.1 45.4 5.6 47 5.6 49.7 V54.3 C5.6 57 7.1 58.6 9.8 58.6 H18.7 C21.4 58.6 22.9 57 22.9 54.3 V49.7 C22.9 47 21.4 45.4 18.7 45.4 H9.8 Z",
    // K (31.25..55.75)
    "M31.25 42 H34.9 V50.6 L49.8 42 H55.5 L40.8 51.6 L55.75 62 H49.6 L34.9 52.8 V62 H31.25 V42 Z",
    // E (60.5..85)
    "M60.5 42 H84.6 V45.4 H64.15 V50.2 H81.6 V53.6 H64.15 V58.6 H85 V62 H60.5 V42 Z",
    // R (89.75..114.25)
    "M89.75 42 H106.8 C111.5 42 114.2 44.3 114.2 48.1 C114.2 51.3 112 53.5 108.4 54.1 L114.25 62 H109.7 L104.3 54.4 H93.4 V62 H89.75 V42 Z M93.4 45.3 V51.2 H106.3 C109.1 51.2 110.6 50.1 110.6 48.2 C110.6 46.3 109.1 45.3 106.3 45.3 H93.4 Z",
    // E (119..143.5)
    "M119 42 H143.1 V45.4 H122.65 V50.2 H140.1 V53.6 H122.65 V58.6 H143.5 V62 H119 V42 Z",
    // K (148.25..172.75)
    "M148.25 42 H151.9 V50.6 L166.8 42 H172.5 L157.8 51.6 L172.75 62 H166.6 L151.9 52.8 V62 H148.25 V42 Z",
    // E (177.5..202)
    "M177.5 42 H201.6 V45.4 H181.15 V50.2 H198.6 V53.6 H181.15 V58.6 H202 V62 H177.5 V42 Z",
  ],
} as const;

interface DavidWordmarkProps {
  tone?: BrandLogoTone;
  layout?: "stacked" | "inline";
  className?: string;
  showPhrase?: boolean;
}

/**
 * Geometric vector wordmark faithfully matching DAVID (with signature open-apex A)
 * stacked directly above edge-justified OKEREKE from the approved brand showcase.
 */
export function DavidWordmark({
  tone = "dark",
  layout = "stacked",
  className = "h-9 w-auto",
  showPhrase = false,
}: DavidWordmarkProps) {
  const davidFill =
    tone === "black"
      ? BRAND_TOKENS.colors.pureBlack
      : tone === "white"
        ? BRAND_TOKENS.colors.pureWhite
        : tone === "light"
          ? BRAND_TOKENS.colors.inkLightPrimary
          : BRAND_TOKENS.colors.pureWhite;

  const okerekeFill =
    tone === "black"
      ? BRAND_TOKENS.colors.pureBlack
      : tone === "white"
        ? BRAND_TOKENS.colors.pureWhite
        : tone === "light"
          ? BRAND_TOKENS.colors.cobaltBlue
          : BRAND_TOKENS.colors.iceBlueWordmark;

  const phraseFill =
    tone === "black"
      ? BRAND_TOKENS.colors.pureBlack
      : tone === "white"
        ? "rgba(255,255,255,0.82)"
        : tone === "light"
          ? BRAND_TOKENS.colors.inkLightSecondary
          : BRAND_TOKENS.colors.inkDarkSecondary;

  if (layout === "inline") {
    return (
      <span
        className={`inline-flex items-baseline gap-1.5 font-display font-bold uppercase tracking-[0.12em] select-none ${className}`}
      >
        <span style={{ color: davidFill }}>DAVID</span>
        <span style={{ color: okerekeFill }}>OKEREKE</span>
      </span>
    );
  }

  return (
    <svg
      viewBox={showPhrase ? "0 0 206 86" : "0 0 206 64"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="David Okereke"
      className={className}
    >
      {/* Row 1: DAVID — pure vector geometric paths featuring open-apex A */}
      <g fill={davidFill}>
        {WORDMARK_GLYPH_PATHS.david.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {/* Row 2: OKEREKE — pure vector geometric paths justified to exact same width */}
      <g fill={okerekeFill}>
        {WORDMARK_GLYPH_PATHS.okereke.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {showPhrase && (
        <text
          x="102"
          y="80"
          textAnchor="middle"
          fill={phraseFill}
          fontFamily="JetBrains Mono, ui-monospace, system-ui, sans-serif"
          fontWeight="600"
          fontSize="7.6"
          letterSpacing="2.35"
        >
          BUILD • INNOVATE • INSPIRE
        </text>
      )}
    </svg>
  );
}

interface BrandLockupProps {
  variant?: BrandLogoVariant;
  tone?: BrandLogoTone;
  theme?: "light" | "dark";
  showPhrase?: boolean;
  animateReveal?: boolean;
  className?: string;
}

/**
 * Unified BrandLogo Lockup supporting Primary Horizontal, Compact Navbar,
 * Stacked Vertical, Wordmark-only, and Standalone Monogram across Light, Dark,
 * Monochrome Black, and Monochrome White variants.
 */
export function BrandLogo({
  variant = "compact",
  tone,
  theme = "light",
  showPhrase = false,
  animateReveal = false,
  className = "",
}: BrandLockupProps) {
  const resolvedTone: BrandLogoTone =
    tone ?? (theme === "dark" ? "dark" : "light");

  const dividerColor =
    resolvedTone === "black"
      ? "bg-[#0B1120]/40"
      : resolvedTone === "white"
        ? "bg-white/40"
        : resolvedTone === "light"
          ? "bg-[#1D4ED8]/45"
          : "bg-[#38BDF8]/55";

  if (variant === "monogram") {
    return (
      <DoMonogram
        tone={resolvedTone}
        animateReveal={animateReveal}
        className={className || "h-8 w-auto"}
      />
    );
  }

  if (variant === "wordmark") {
    return (
      <DavidWordmark
        tone={resolvedTone}
        showPhrase={showPhrase}
        className={className || "h-10 w-auto"}
      />
    );
  }

  if (variant === "compact") {
    return (
      <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <DoMonogram
          tone={resolvedTone}
          animateReveal={animateReveal}
          className="h-6 sm:h-7 w-auto shrink-0"
        />
        <span aria-hidden="true" className={`w-px h-5 ${dividerColor} shrink-0`} />
        <DavidWordmark
          tone={resolvedTone}
          layout="inline"
          className="text-[12.5px] sm:text-[13.5px] leading-none tracking-[0.12em]"
        />
      </span>
    );
  }

  if (variant === "stacked") {
    return (
      <div className={`inline-flex flex-col items-center gap-3 select-none ${className}`}>
        <DoMonogram
          tone={resolvedTone}
          animateReveal={animateReveal}
          className="h-12 w-auto"
        />
        <DavidWordmark
          tone={resolvedTone}
          showPhrase={showPhrase}
          className="h-11 w-auto"
        />
      </div>
    );
  }

  // Primary horizontal lockup: Monogram | Vertical Hairline | Stacked Wordmark (+ optional BUILD • INNOVATE • INSPIRE)
  return (
    <div className={`inline-flex items-center gap-4 select-none ${className}`}>
      <DoMonogram
        tone={resolvedTone}
        animateReveal={animateReveal}
        className={showPhrase ? "h-12 sm:h-14 w-auto shrink-0" : "h-10 sm:h-11 w-auto shrink-0"}
      />
      <span
        aria-hidden="true"
        className={`w-[1.5px] ${showPhrase ? "h-12 sm:h-14" : "h-9 sm:h-10"} ${dividerColor} shrink-0`}
      />
      <DavidWordmark
        tone={resolvedTone}
        showPhrase={showPhrase}
        className={showPhrase ? "h-14 sm:h-16 w-auto shrink-0" : "h-10 sm:h-11 w-auto shrink-0"}
      />
    </div>
  );
}
