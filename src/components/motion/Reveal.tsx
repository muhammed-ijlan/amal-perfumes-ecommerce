"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** 0 = hidden, 1 = animate in, 2 = shown instantly (no transition). */
type RevealState = 0 | 1 | 2;

export interface RevealProps {
  children: ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Fades + rises content into view as it nears the viewport. Pre-triggers 240px
 * early, reveals already-visible content instantly (no blank flash), respects
 * reduced motion, and has a poll/timeout fallback for throttled/hidden frames.
 */
export function Reveal({ children, delay = 0, distance = 28, className, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState(2);
      return;
    }

    // Already in (or above) the viewport on mount → show immediately.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setState(rect.top < window.innerHeight * 0.5 ? 2 : 1);
      return;
    }

    let gotCallback = false;
    let revealed = false;
    const reveal = (next: RevealState) => {
      if (!revealed) {
        revealed = true;
        setState(next);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        gotCallback = true;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(1);
            observer.disconnect();
          }
        }
      },
      { threshold: 0, rootMargin: "0px 0px 240px 0px" },
    );
    observer.observe(el);

    const fallback = setTimeout(() => {
      if (!gotCallback) reveal(2);
    }, 800);

    let pollId: ReturnType<typeof setTimeout>;
    const poll = () => {
      if (revealed) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 120 && r.bottom > -120) {
        reveal(2);
      } else {
        pollId = setTimeout(poll, 350);
      }
    };
    pollId = setTimeout(poll, 350);

    return () => {
      observer.disconnect();
      clearTimeout(fallback);
      clearTimeout(pollId);
    };
  }, []);

  const shown = state > 0;
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : `translateY(${distance}px)`,
        transition:
          state === 2
            ? "none"
            : `opacity 560ms var(--ease-luxe) ${delay}ms, transform 560ms var(--ease-luxe) ${delay}ms`,
        willChange: "opacity, transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
