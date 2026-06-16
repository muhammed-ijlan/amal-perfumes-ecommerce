"use client";

import { useEffect, useState } from "react";
import { BREAKPOINTS } from "@/constants/ui";

export interface Viewport {
  isMobile: boolean;
  isTablet: boolean;
}

/**
 * Server and first client render assume desktop so hydration always matches;
 * the effect corrects to the real viewport on mount. `isTablet` means "below the
 * tablet breakpoint" and is therefore also true on mobile (mirrors the prototype).
 */
const DESKTOP: Viewport = { isMobile: false, isTablet: false };

export function useViewport(): Viewport {
  const [viewport, setViewport] = useState<Viewport>(DESKTOP);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      const w = window.innerWidth;
      setViewport({ isMobile: w < BREAKPOINTS.mobile, isTablet: w < BREAKPOINTS.tablet });
    };
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return viewport;
}
