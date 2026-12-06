import { useEffect, useRef, useState } from "react";
import {
  formatAnimatedMetricValue,
  parseAnimatedMetricValue,
} from "../utils/portfolioHelpers";

interface AnimatedCounterProps {
  value: string;
}

export default function AnimatedCounter({ value }: AnimatedCounterProps) {
  const parsed = parseAnimatedMetricValue(value);
  const [display, setDisplay] = useState<string>(value);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    setDisplay(value);
    animatedRef.current = false;
  }, [value]);

  useEffect(() => {
    const el = elRef.current;
    if (!el || !parsed.animatable || typeof window === "undefined") {
      setDisplay(value);
      return;
    }

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        const duration = 900;
        const start = performance.now();

        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = parsed.target * eased;
          setDisplay(formatAnimatedMetricValue(parsed, current));
          if (t < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            setDisplay(value);
          }
        };

        rafId = window.requestAnimationFrame(step);
        observer.disconnect();
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [value, parsed.animatable, parsed.target, parsed.prefix, parsed.suffix, parsed.useCommas]);

  return <span ref={elRef}>{display}</span>;
}
