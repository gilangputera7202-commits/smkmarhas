"use client";

import Image from "next/image";
import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface SeasonCardProps {
  title: string;
  subtitle: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  className?: string;
}

interface SeasonalHoverCardsProps {
  cards: SeasonCardProps[];
  className?: string;
}

const SeasonCard = ({
  title,
  subtitle,
  description,
  imageSrc,
  imageAlt,
  className,
  isActive,
  onToggleActive,
  onClearActive,
}: SeasonCardProps & {
  isActive: boolean;
  onToggleActive: () => void;
  onClearActive: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onToggleActive}
      onMouseEnter={() => {
        if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
          onClearActive();
        }
      }}
      aria-expanded={isActive}
      className={cn(
        "group relative flex w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[22px] bg-slate-950 p-5 text-left ring-1 ring-slate-900/10 shadow-[0_14px_34px_rgba(15,23,42,0.12)] transition-[flex-grow,transform,box-shadow,ring-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4c430] min-h-[260px] sm:min-h-[300px] lg:min-h-0 lg:h-[460px] xl:h-[490px] lg:min-w-0 lg:flex-1 lg:hover:flex-[2.7] lg:hover:shadow-[0_22px_50px_rgba(15,23,42,0.22)] lg:hover:ring-slate-900/25 lg:focus-visible:flex-[2.7]",
        isActive &&
          "ring-2 ring-[#f4c430]/80 shadow-[0_22px_50px_rgba(15,23,42,0.22)] lg:flex-[2.7]",
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt={imageAlt || title}
        fill
        unoptimized
        loading="lazy"
        sizes="(min-width: 1024px) 35vw, 100vw"
        className={cn(
          "object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105",
          isActive && "scale-105",
        )}
      />

      {/* Neutral dark scrim overlay at rest (zero green wash, Tailwind v4 safe) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/38 to-black/10 transition-opacity duration-500"
      />

      {/* Deeper neutral dark scrim on hover/focus for crisp multi-line text contrast */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-t from-black/94 via-black/72 to-black/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100",
          isActive && "opacity-100",
        )}
      />

      {/* Bottom stacked typography container */}
      <div className="relative z-10 mt-auto flex w-full flex-col">
        <span className="inline-flex w-fit items-center whitespace-nowrap rounded-full border border-white/25 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[#fde047] uppercase sm:bg-black/45 sm:backdrop-blur-md">
          {subtitle}
        </span>

        <h3 className="font-display mt-2.5 text-base font-bold leading-snug text-white drop-shadow-xs sm:text-[17px] xl:text-[18.5px]">
          {title}
        </h3>

        <div
          className={cn(
            "overflow-hidden transition-[max-height,opacity,margin-top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] mt-2.5 max-h-[260px] opacity-100 lg:mt-0 lg:max-h-0 lg:opacity-0 lg:group-hover:mt-3 lg:group-hover:max-h-[260px] lg:group-hover:opacity-100 lg:group-focus-visible:mt-3 lg:group-focus-visible:max-h-[260px] lg:group-focus-visible:opacity-100",
            isActive && "lg:mt-3 lg:max-h-[260px] lg:opacity-100",
          )}
        >
          <p className="text-xs leading-relaxed text-white/92 sm:text-[13.5px] xl:text-[14px]">
            {description}
          </p>
        </div>
      </div>
    </button>
  );
};

export function SeasonalHoverCards({
  cards,
  className,
}: SeasonalHoverCardsProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3.5 sm:grid sm:grid-cols-2 lg:flex lg:flex-row lg:flex-nowrap lg:items-stretch lg:gap-3.5",
        className,
      )}
    >
      {cards.map((card, index) => (
        <SeasonCard
          key={card.title}
          title={card.title}
          subtitle={card.subtitle}
          description={card.description}
          imageSrc={card.imageSrc}
          imageAlt={card.imageAlt}
          className={cn(
            cards.length === 5 && index === 4
              ? "sm:col-span-2 lg:col-span-1"
              : "",
            card.className,
          )}
          isActive={activeIndex === index}
          onToggleActive={() =>
            setActiveIndex((prev) => (prev === index ? null : index))
          }
          onClearActive={() => {
            if (activeIndex !== null) setActiveIndex(null);
          }}
        />
      ))}
    </div>
  );
}
