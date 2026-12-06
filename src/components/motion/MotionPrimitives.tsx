import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

export function useIsFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches && window.innerWidth >= 768);
    update();
    mq.addEventListener?.("change", update);
    window.addEventListener("resize", update);
    return () => {
      mq.removeEventListener?.("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return fine;
}

/**
 * Thin calibrated GPU-accelerated reading progress line across the top header
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="h-[2px] w-full bg-gradient-to-r from-[#1D4ED8] via-[#0284C7] to-[#7C3AED] dark:from-blue-400 dark:via-sky-400 dark:to-violet-400"
    />
  );
}

/**
 * Word-by-word masked editorial headline reveal
 */
export function KineticHeadline({
  text,
  className = "",
  highlightWords = [],
  delay = 0,
}: {
  text: string;
  className?: string;
  highlightWords?: string[];
  delay?: number;
}) {
  const shouldReduce = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  if (shouldReduce) {
    return (
      <h1 className={className} style={{ textWrap: "balance" }}>
        {text}
      </h1>
    );
  }

  return (
    <h1 className={className} style={{ textWrap: "balance" }}>
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0 pb-[0.04em]"
          >
            <motion.span
              className={`inline-block ${
                isHighlighted
                  ? "bg-gradient-to-r from-[#1D4ED8] via-[#0284C7] to-[#6D28D9] dark:from-blue-400 dark:via-sky-300 dark:to-violet-400 bg-clip-text text-transparent"
                  : ""
              }`}
              initial={{ y: "105%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{
                duration: 0.52,
                delay: delay + Math.min(idx * 0.04, 0.45),
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </h1>
  );
}

/**
 * Morphing role / capability cycler for hero identity line
 */
export function MorphingRoleTicker({
  roles,
  className = "",
}: {
  roles: string[];
  className?: string;
}) {
  const shouldReduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (shouldReduce || roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % roles.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [roles.length, shouldReduce]);

  const activeRole = roles[index % roles.length] || roles[0] || "";

  if (shouldReduce) {
    return <span className={className}>{activeRole}</span>;
  }

  return (
    <span className={`inline-flex overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={activeRole}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {activeRole}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Tactile magnetic surface on desktop fine pointer, standard accessible button/link on touch
 */
export function MagneticWrap({
  children,
  strength = 0.18,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const isFine = useIsFinePointer();
  const shouldReduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24 });
  const springY = useSpring(y, { stiffness: 320, damping: 24 });

  if (!isFine || shouldReduce) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  const handleMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Interactive 3D perspective stage with subtle specular tracking on fine pointers
 */
export function TiltStage({
  children,
  className = "",
  maxTilt = 4.5,
  glowColor = "rgba(59, 130, 246, 0.16)",
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
}) {
  const isFine = useIsFinePointer();
  const shouldReduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotateY = useSpring(
    useTransform(mx, [0, 1], [-maxTilt, maxTilt]),
    { stiffness: 220, damping: 26 }
  );
  const rotateX = useSpring(
    useTransform(my, [0, 1], [maxTilt, -maxTilt]),
    { stiffness: 220, damping: 26 }
  );
  const [hovered, setHovered] = useState(false);
  const [spotPos, setSpotPos] = useState({ x: 50, y: 50 });

  if (!isFine || shouldReduce) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  const handleMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    mx.set(px);
    my.set(py);
    setSpotPos({ x: Math.round(px * 100), y: Math.round(py * 100) });
  };

  const handleLeave = () => {
    setHovered(false);
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transformPerspective: 1100,
        rotateX,
        rotateY,
      }}
      className={`relative transition-shadow duration-200 ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(420px circle at ${spotPos.x}% ${spotPos.y}%, ${glowColor}, transparent 65%)`,
        }}
      />
    </motion.div>
  );
}
