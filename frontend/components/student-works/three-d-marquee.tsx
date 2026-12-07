"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MarqueeImage {
  src: string;
  alt: string;
  label?: string;
}

export interface ThreeDMarqueeProps {
  images: MarqueeImage[];
  className?: string;
}

export function ThreeDMarquee({ images, className = "" }: ThreeDMarqueeProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: "150px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const duplicated = [...images, ...images];
  const cols = 4;
  const groupSize = Math.ceil(duplicated.length / cols);
  const imageGroups = Array.from({ length: cols }, (_, index) =>
    duplicated.slice(index * groupSize, (index + 1) * groupSize),
  );

  return (
    <section
      ref={rootRef}
      className={cn(
        "mx-auto block h-[420px] overflow-hidden bg-transparent sm:h-[470px]",
        className,
      )}
    >
      <div
        className="flex h-full w-full items-center justify-center"
        style={{
          transform: "rotateX(52deg) rotateY(0deg) rotateZ(40deg)",
        }}
      >
        <div className="w-full scale-90 overflow-hidden sm:scale-100">
          <div className="relative grid h-full w-full origin-center grid-cols-2 gap-4 sm:grid-cols-4">
            {imageGroups.map((group, idx) => (
              <motion.div
                key={`col-${idx}`}
                animate={
                  inView ? { y: idx % 2 === 0 ? 75 : -75 } : { y: 0 }
                }
                transition={{
                  duration: idx % 2 === 0 ? 11 : 15,
                  repeat: inView ? Infinity : 0,
                  repeatType: "reverse",
                  ease: "linear",
                }}
                className="relative flex flex-col items-center gap-5 will-change-transform"
              >
                <div className="absolute top-0 left-0 h-full w-px bg-slate-300/60 dark:bg-slate-800" />
                {group.map((image, imgIdx) => (
                  <div key={`${image.alt}-${imgIdx}`} className="relative">
                    <img
                      src={image.src}
                      alt={image.alt}
                      width={480}
                      height={340}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/11] w-full max-w-[210px] rounded-xl object-cover shadow-lg ring-1 ring-slate-300/40 transition-transform duration-300 hover:-translate-y-2 dark:ring-slate-700/50"
                    />
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ThreeDMarquee;
