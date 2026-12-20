"use client";

import { useCallback, useState, type CSSProperties } from "react";

export interface RemoteImageProps {
  src: string;
  alt: string;
  /**
   * Cover-fill the nearest positioned ancestor (absolute inset:0, object-fit:cover).
   * Otherwise the image flows at its intrinsic ratio.
   */
  fill?: boolean;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  draggable?: boolean;
}

/** Warm ivory sweep painted as the `<img>`'s own background — shows only where
 *  the image itself has no opaque pixels yet, so it matches the element's box
 *  exactly (no wrapper, no layout risk) and is naturally covered once the photo
 *  paints in. */
const SHIMMER =
  "bg-no-repeat bg-[length:200%_100%] bg-[linear-gradient(100deg,var(--color-ivory-200)_20%,var(--color-ivory-50)_40%,var(--color-ivory-50)_60%,var(--color-ivory-200)_80%)] motion-safe:animate-shimmer";
const ERRORED = "bg-line";

/**
 * Thin wrapper around catalogue imagery.
 *
 * Product/campaign images are hot-linked from the Shopify CDN and already carry
 * `?width=…` sizing params, so they are served via a plain <img> (with native
 * lazy-loading) rather than re-optimised by next/image. If assets are ever
 * brought in-house, this is the single place to switch to next/image.
 *
 * Shows a shimmer placeholder until the image loads (or a static neutral tone
 * if it fails), painted as the element's own background so it's pixel-perfect
 * against every consumer's sizing — cards, logos, banners — with no extra DOM.
 */
export function RemoteImage({
  src,
  alt,
  fill = false,
  priority = false,
  className,
  style,
  draggable = false,
}: RemoteImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  // Cached images can finish loading before React attaches the load handler.
  const checkImage = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setStatus(img.naturalWidth ? "loaded" : "error");
  }, []);

  const fillStyle: CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }
    : {};

  return (
    <img
      key={src}
      ref={checkImage}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={draggable}
      className={[className, status === "loading" ? SHIMMER : status === "error" ? ERRORED : null]
        .filter(Boolean)
        .join(" ")}
      style={{ ...fillStyle, ...style }}
      onLoad={() => setStatus("loaded")}
      onError={() => setStatus("error")}
    />
  );
}
