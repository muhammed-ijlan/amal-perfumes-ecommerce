"use client";

import { useEffect, useState, type RefObject } from "react";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Progress (0..1) of a tall element scrolling past a sticky stage — the driver
 * for the pinned scroll-story sections. Uses a scroll listener plus a 350ms poll
 * so throttled/hidden iframes (captures, exports) still resolve the right state.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  disabled = false,
): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (disabled) return;
    const el = ref.current;
    if (!el) return;

    let pollId: ReturnType<typeof setTimeout>;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? clamp01(-rect.top / total) : 0;
      setProgress((prev) => (Math.abs(prev - p) < 0.0005 ? prev : p));
    };

    const onScroll = () => update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const poll = () => {
      update();
      pollId = setTimeout(poll, 350);
    };
    pollId = setTimeout(poll, 350);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(pollId);
    };
  }, [ref, disabled]);

  return progress;
}
