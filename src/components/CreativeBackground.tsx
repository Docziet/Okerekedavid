import AmbientBackdrop from "./AmbientBackdrop";

export type CreativeBackgroundVariant =
  | "hero-architectural"
  | "orbital-topo"
  | "cinema-aurora"
  | "paper-monograph"
  | "neural-mesh"
  | "closing-stage";

interface CreativeBackgroundProps {
  variant: CreativeBackgroundVariant;
  className?: string;
}

export default function CreativeBackground({
  variant,
  className = "",
}: CreativeBackgroundProps) {
  if (variant === "hero-architectural") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-tech-grid opacity-85" />
        <div className="absolute inset-0 bg-ai-aurora" />
        <div className="absolute inset-0 bg-editorial-grain" />
        <AmbientBackdrop variant="cobalt" className="opacity-45 dark:opacity-65" />

        {/* Orbital Vector Geometry (right stage corner) */}
        <svg
          viewBox="0 0 600 600"
          className="hidden md:block absolute -right-28 -top-24 w-[620px] h-[620px] text-[#1D4ED8]/12 dark:text-blue-400/15 animate-slow-orbit"
          fill="none"
        >
          <circle cx="300" cy="300" r="245" stroke="currentColor" strokeWidth="1" strokeDasharray="6 10" />
          <circle cx="300" cy="300" r="185" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="300" cy="300" r="120" stroke="currentColor" strokeWidth="1" strokeDasharray="3 8" />
          <line x1="300" y1="20" x2="300" y2="580" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.45" />
          <line x1="20" y1="300" x2="580" y2="300" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.45" />
        </svg>
      </div>
    );
  }

  if (variant === "orbital-topo") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div className="absolute inset-x-0 top-0 h-96 bg-tech-grid opacity-55" />
        <div className="absolute inset-0 bg-ai-atmosphere opacity-85" />
        <svg
          viewBox="0 0 500 500"
          className="hidden lg:block absolute -left-32 top-16 w-[460px] h-[460px] text-[#1D4ED8]/10 dark:text-blue-400/10 animate-slow-orbit-reverse"
          fill="none"
        >
          <circle cx="250" cy="250" r="210" stroke="currentColor" strokeWidth="1" strokeDasharray="8 12" />
          <circle cx="250" cy="250" r="145" stroke="currentColor" strokeWidth="0.8" />
          <rect
            x="145"
            y="145"
            width="210"
            height="210"
            rx="18"
            stroke="currentColor"
            strokeWidth="0.8"
            transform="rotate(24 250 250)"
          />
        </svg>
      </div>
    );
  }

  if (variant === "cinema-aurora") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_18%_0%,rgba(29,78,216,0.28),transparent_65%),radial-gradient(ellipse_55%_45%_at_92%_85%,rgba(124,58,237,0.2),transparent_65%)]" />
        <div className="absolute inset-0 bg-tech-grid opacity-30" />
        <div className="absolute inset-0 bg-editorial-grain" />
        <AmbientBackdrop variant="indigo" className="opacity-45" />
      </div>
    );
  }

  if (variant === "paper-monograph") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-paper-lines" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_90%_8%,rgba(29,78,216,0.065),transparent_65%)] dark:bg-[radial-gradient(ellipse_55%_40%_at_90%_8%,rgba(59,130,246,0.14),transparent_65%)]" />
      </div>
    );
  }

  if (variant === "neural-mesh") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-tech-dots opacity-55" />
        <div className="absolute inset-0 bg-ai-aurora opacity-65" />
        <AmbientBackdrop variant="cobalt" className="opacity-28 dark:opacity-45" />
      </div>
    );
  }

  // closing-stage
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_82%_15%,rgba(37,99,235,0.26),transparent_65%),radial-gradient(ellipse_55%_50%_at_12%_88%,rgba(14,165,233,0.16),transparent_60%)]" />
      <div className="absolute inset-0 bg-tech-grid opacity-30" />
      <div className="absolute inset-0 bg-editorial-grain" />
      <AmbientBackdrop variant="emerald" className="opacity-35" />
    </div>
  );
}
