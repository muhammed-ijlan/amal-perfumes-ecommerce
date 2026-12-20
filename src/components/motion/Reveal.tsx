"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export interface RevealProps {
  children: ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
  style?: CSSProperties;
}

/** Content is visible by default, even before hydration or during fast scrolling. */
export function Reveal({ children, delay = 0, distance = 28, className, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver || !el.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      el.getBoundingClientRect().top < window.innerHeight) return;

    let animation: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      if (entry.boundingClientRect.top < window.innerHeight * 0.7) return;
      animation = el.animate([
        { opacity: 0.75, transform: `translateY(${Math.min(distance, 12)}px)` },
        { opacity: 1, transform: "none" },
      ], { duration: 320, delay: Math.min(delay, 90), easing: "ease-out", fill: "backwards" });
    }, { rootMargin: "0px 0px 80px" });
    observer.observe(el);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [delay, distance]);

  return <div ref={ref} className={className} style={style}>{children}</div>;
}
