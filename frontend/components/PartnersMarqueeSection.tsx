"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { resolveMediaUrl } from "@/lib/api";
import { fetchHomeBundle } from "@/lib/home-bundle";

type Partner = {
  name: string;
  logo: string;
  isWordmark: boolean;
  marqueeRow?: number;
};

const ROW_ONE_FALLBACK: Partner[] = [
  { name: "Honda", logo: "/images/partners/honda.svg", isWordmark: false },
  { name: "Toyota", logo: "/images/partners/toyota.svg", isWordmark: false },
  { name: "Suzuki", logo: "/images/partners/suzuki.svg", isWordmark: false },
  { name: "Yamaha", logo: "/images/partners/yamaha.svg", isWordmark: false },
  { name: "Bosch", logo: "/images/partners/bosch.svg", isWordmark: false },
];

const ROW_TWO_FALLBACK: Partner[] = [
  {
    name: "Mitsubishi",
    logo: "/images/partners/mitsubishi.svg",
    isWordmark: false,
  },
  { name: "Intel", logo: "/images/partners/intel.svg", isWordmark: true },
  { name: "Cisco", logo: "/images/partners/cisco.svg", isWordmark: true },
  { name: "Lenovo", logo: "/images/partners/lenovo.svg", isWordmark: true },
  { name: "ASUS", logo: "/images/partners/asus.svg", isWordmark: true },
];

function MarqueeRow({
  items,
  slow = false,
  running = true,
}: {
  items: Partner[];
  slow?: boolean;
  running?: boolean;
}) {
  // Two identical runs keep the -50% loop seamless on wide displays.
  const half = items.length >= 8 ? items : [...items, ...items];
  const track = [...half, ...half];

  return (
    <div
      style={{ animationPlayState: running ? "running" : "paused" }}
      className={`flex w-max items-center gap-5 py-2 sm:gap-7 ${
        slow ? "animate-marquee-rtl-slow" : "animate-marquee-rtl"
      } ${running ? "will-change-transform" : ""}`}
    >
      {track.map((partner, idx) => (
        <div
          key={`${partner.name}-${idx}`}
          aria-hidden={idx >= items.length}
          className="flex h-28 shrink-0 items-center justify-center gap-4 rounded-2xl border border-[#0f6e47]/10 bg-[#f5faf7] px-9 shadow-[0_8px_24px_rgba(11,35,64,0.05)] transition-transform duration-300 hover:scale-[1.03] sm:h-32 sm:px-12"
        >
          <img
            src={resolveMediaUrl(partner.logo)}
            alt={`Logo ${partner.name}`}
            width={partner.isWordmark ? 155 : 56}
            height={partner.isWordmark ? 48 : 56}
            loading="lazy"
            decoding="async"
            className={
              partner.isWordmark
                ? "h-11 w-auto max-w-[155px] object-contain sm:h-12"
                : "h-12 w-12 object-contain sm:h-14 sm:w-14"
            }
          />
          {!partner.isWordmark && (
            <span className="font-display text-xl font-bold tracking-tight text-[#0d261c] sm:text-2xl">
              {partner.name}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function PartnersMarqueeSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [rowOne, setRowOne] = useState<Partner[]>(ROW_ONE_FALLBACK);
  const [rowTwo, setRowTwo] = useState<Partner[]>(ROW_TWO_FALLBACK);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: "160px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    void fetchHomeBundle().then((bundle) => {
      const data = bundle?.partners;
      if (!active || !data || data.length === 0) return;
      const r1 = data
        .filter((p) => p.marqueeRow !== 2)
        .map((p) => ({
          name: p.name,
          logo: p.logoUrl,
          isWordmark: p.isWordmark,
        }));
      const r2 = data
        .filter((p) => p.marqueeRow === 2)
        .map((p) => ({
          name: p.name,
          logo: p.logoUrl,
          isWordmark: p.isWordmark,
        }));
      if (r1.length > 0) setRowOne(r1);
      if (r2.length > 0) setRowTwo(r2);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="bkk"
      className="cv-auto overflow-hidden bg-white py-16 text-[#0d261c] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6 text-center sm:px-10 lg:px-14">
        <p className="text-xs font-bold tracking-[0.22em] text-[#0f6e47] uppercase">
          BKK &amp; Kemitraan
        </p>
        <h2 className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-[#0d261c] sm:text-4xl lg:text-[2.5rem]">
          Mitra Industri Kami
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#42574d] sm:text-base">
          Dipercaya berbagai perusahaan manufaktur, otomotif, dan teknologi
          untuk program PKL serta penyaluran kerja lulusan SMK Marhas Margahayu.
        </p>
      </div>

      <div className="relative mt-12 w-full space-y-5 overflow-hidden sm:space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-36"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-36"
        />

        <MarqueeRow items={rowOne} running={inView} />
        <MarqueeRow items={rowTwo} slow running={inView} />
      </div>

      <div className="mt-10 flex justify-center px-6">
        <Link
          href="/kontak"
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-7 py-3.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_24px_rgba(15,23,42,0.16)] transition hover:bg-slate-800 sm:text-sm"
        >
          <span>Ajukan Kerja Sama Industri</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
