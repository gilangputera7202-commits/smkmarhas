"use client";

import { useEffect, useRef, useState } from "react";

interface AdaptiveCoverImageProps {
  src: string;
  alt: string;
  /** Container classes (must define width & height / aspect ratio) */
  className?: string;
  /** Extra classes applied to the main foreground image (e.g. hover scale) */
  imgClassName?: string;
  priority?: boolean;
  /**
   * Aspect ratio threshold below which the image switches to "zoom-out blur"
   * mode (ambient blurred backdrop + sharp full uncropped foreground).
   * Default 1.32 catches 9:16, 3:4, 4:5 Instagram posters, and 1:1 square photos.
   */
  portraitThreshold?: number;
}

/**
 * Smart editorial cover image:
 * - Landscape photos (w/h >= 1.32) fill edge-to-edge cleanly with object-cover.
 * - Portrait & square posters (w/h < 1.32) render full & uncropped (object-contain)
 *   centered over a zoomed-out blurred backdrop of the same photo so heads & poster
 *   text are never chopped off.
 */
export default function AdaptiveCoverImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  priority = false,
  portraitThreshold = 1.32,
}: AdaptiveCoverImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isPortrait, setIsPortrait] = useState(false);

  const evaluateDimensions = (el: HTMLImageElement | null) => {
    if (!el || !el.naturalWidth || !el.naturalHeight) return;
    const ratio = el.naturalWidth / el.naturalHeight;
    setIsPortrait(ratio < portraitThreshold);
  };

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      const id = window.requestAnimationFrame(() => evaluateDimensions(el));
      return () => window.cancelAnimationFrame(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, portraitThreshold]);

  return (
    <div className={`relative overflow-hidden bg-slate-900/5 ${className}`}>
      {isPortrait && (
        <>
          <img
            src={src}
            width={960}
            height={540}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 transform-gpu object-cover object-center opacity-95 blur-2xl brightness-[0.65] saturate-110"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black/15"
          />
        </>
      )}

      <img
        ref={imgRef}
        src={src}
        width={960}
        height={540}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        onLoad={(e) => evaluateDimensions(e.currentTarget)}
        className={`relative z-10 h-full w-full transition-transform duration-500 ${
          isPortrait
            ? "object-contain object-center drop-shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
            : "object-cover object-center"
        } ${imgClassName}`}
      />
    </div>
  );
}
