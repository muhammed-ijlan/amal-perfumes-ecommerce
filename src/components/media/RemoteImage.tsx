import type { CSSProperties } from "react";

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

/**
 * Thin wrapper around catalogue imagery.
 *
 * Product/campaign images are hot-linked from the Shopify CDN and already carry
 * `?width=…` sizing params, so they are served via a plain <img> (with native
 * lazy-loading) rather than re-optimised by next/image. If assets are ever
 * brought in-house, this is the single place to switch to next/image.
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
  const fillStyle: CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }
    : {};

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      draggable={draggable}
      className={className}
      style={{ ...fillStyle, ...style }}
    />
  );
}
