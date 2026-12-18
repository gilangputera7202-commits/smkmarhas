"use client";

import Link from "next/link";
import { programSrcSet } from "@/lib/home-images";
import { useEffect, useState } from "react";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import { fetchHomeBundle } from "@/lib/home-bundle";

type FacilityItem = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
};

const FACILITIES: FacilityItem[] = [
  {
    id: "lab-rpl-coding",
    title: "Laboratorium Coding & Rekayasa Perangkat Lunak",
    category: "Lab PPLG & IT",
    description:
      "Lab komputer ber-AC dengan perangkat workstation modern untuk praktik pemrograman web, aplikasi mobile, basis data, dan pengembangan gim.",
    image: "/images/fasilitas-coding.webp",
  },
  {
    id: "studio-uiux",
    title: "Studio Desain UI/UX & Kolaborasi Proyek",
    category: "Lab PPLG & IT",
    description:
      "Ruang diskusi tim proyek perangkat lunak, perancangan antarmuka digital, dan pembinaan kompetensi LKS bersama mentor industri.",
    image: "/images/fasilitas-coding.webp",
  },
  {
    id: "bengkel-bubut",
    title: "Workshop Mesin Bubut & Pemesinan Presisi",
    category: "Bengkel Mesin & Otomotif",
    description:
      "Area praktik pemesinan individual dengan mesin bubut, frais, dan alat ukur metrologi berstandar keselamatan kerja K3.",
    image: "/images/fasilitas-bubut.webp",
  },
  {
    id: "bengkel-otomotif",
    title: "Bengkel Praktik Otomotif & Injeksi",
    category: "Bengkel Mesin & Otomotif",
    description:
      "Menyediakan stall servis kendaraan, trainer EFI, scanner diagnostik, dan perlengkapan mekanik berstandar industri.",
    image: "/images/tmo-hero-bg.webp",
  },
  {
    id: "gedung-utama",
    title: "Gedung Utama & Ruang Belajar Nyaman",
    category: "Sarana Kampus",
    description:
      "Gedung representatif SMK Pusat Keunggulan dengan lingkungan bersih, aman, dan ruang kelas nyaman.",
    image: "/images/hero-marhas-bg.webp",
  },
  {
    id: "lapangan-kampus",
    title: "Halaman Kampus & Aula Kegiatan",
    category: "Sarana Kampus",
    description:
      "Halaman terpadu SMK Marhas Margahayu untuk apel pagi, expo inovasi siswa, serta campus hiring mitra industri.",
    image: "/images/fasilitas-kampus.webp",
  },
  {
    id: "lab-gim",
    title: "Lab Pengembangan Gim & Aset Digital",
    category: "Lab PPLG & IT",
    description:
      "Fasilitas pendukung pembelajaran pengembangan gim interaktif, grafis digital, dan simulasi deployment aplikasi.",
    image: "/images/bg-pplg.webp",
  },
  {
    id: "ruang-cnc",
    title: "Ruang Pemrograman CNC & CAD/CAM",
    category: "Bengkel Mesin & Otomotif",
    description:
      "Sarana perancangan gambar teknik CAD/CAM dan simulasi pemrograman CNC untuk siswa program keahlian Teknik Mesin.",
    image: "/images/bg-mesin.webp",
  },
];

export default function FacilitiesSection({
  showViewMore = true,
}: {
  showViewMore?: boolean;
}) {
  const [items, setItems] = useState<FacilityItem[]>(FACILITIES);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = showViewMore
      ? fetchHomeBundle().then((b) => b?.facilities ?? null)
      : publicFetch<
          Array<{
            id: string;
            title: string;
            category: string;
            description: string;
            imageUrl: string;
          }>
        >("/public/facilities");

    void load.then((data) => {
      if (active && data && data.length > 0) {
        setItems(
          data.slice(0, 8).map((f) => ({
            id: f.id,
            title: f.title,
            category: f.category,
            description: f.description,
            image: resolveMediaUrl(f.imageUrl),
          })),
        );
      }
    });
    return () => {
      active = false;
    };
  }, [showViewMore]);

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length,
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length,
    );
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length,
        );
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section
      id="fasilitas"
      className="cv-auto relative overflow-hidden bg-[#f8fafc] pt-20 pb-0 text-slate-900 sm:pt-24 lg:pt-28"
    >
      {/* Clean consistent subtle dot-grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(#cbd5e1 1.25px, transparent 1.25px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Full-Width Wrapper keeping Side Models tucked flush at extreme outer edges */}
      <div className="relative mx-auto w-full max-w-[1680px]">
        {/* Left Student Model pinned at far bottom-left edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-4 z-10 hidden xl:block 2xl:left-0"
        >
          <div className="relative flex items-end">
            <div className="absolute bottom-0 left-2 h-[280px] w-[170px] rounded-t-full bg-slate-200/65" />
            <img
              src="/images/model-left.webp"
              width={596}
              height={1400}
              alt="Siswi SMK Marhas Margahayu"
              loading="lazy"
              decoding="async"
              className="relative z-10 h-[370px] w-auto object-contain object-bottom drop-shadow-[0_16px_28px_rgba(15,23,42,0.14)] 2xl:h-[440px]"
            />
          </div>
        </div>

        {/* Right Student Model pinned at far bottom-right edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 bottom-0 z-10 hidden xl:block 2xl:right-0"
        >
          <div className="relative flex items-end justify-end">
            <div className="absolute right-2 bottom-0 h-[280px] w-[170px] rounded-t-full bg-slate-200/65" />
            <img
              src="/images/model-right.webp"
              width={657}
              height={1400}
              alt="Siswi SMK Marhas Margahayu"
              loading="lazy"
              decoding="async"
              className="relative z-10 h-[370px] w-auto object-contain object-bottom drop-shadow-[0_16px_28px_rgba(15,23,42,0.14)] 2xl:h-[440px]"
            />
          </div>
        </div>

        <div className="relative z-20 mx-auto max-w-[1260px] px-6 pb-20 sm:px-10 sm:pb-24 lg:px-10 lg:pb-28 xl:max-w-[1040px] min-[1400px]:max-w-[1140px] 2xl:max-w-[1260px]">
          {/* Centered Header */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.22em] text-slate-500 uppercase">
              Fasilitas
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem]">
              Fasilitas Kami
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Sarana praktik dan ruang belajar berstandar industri untuk mendukung
              kompetensi siswa SMK Marhas Margahayu.
            </p>
          </div>

          {/* Mobile: Compact horizontal cards. Tablet: 2-col. Desktop: Larger 2 rows x 4 landscape cards between outer edge models */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group relative flex w-full cursor-pointer items-center gap-3.5 overflow-hidden rounded-2xl bg-white p-3 text-left shadow-[0_8px_24px_rgba(15,23,42,0.06)] focus:ring-2 focus:ring-slate-900 focus:outline-none sm:block sm:aspect-[4/3] sm:bg-slate-200 sm:p-0 sm:shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
              >
                {/* Compact 1:1 Thumbnail on Mobile, Full Bleed Landscape on sm+ */}
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:static sm:h-full sm:w-full sm:rounded-none">
                  <img
                    src={item.image}
                    width={480}
                    height={360}
                    srcSet={programSrcSet(item.image)}
                    sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 96px"
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 sm:absolute sm:inset-0"
                  />
                </div>

                {/* Mobile Always-Visible Info */}
                <div className="min-w-0 flex-1 sm:hidden">
                  <span className="text-[10px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                    {item.category}
                  </span>
                  <h3 className="font-display mt-0.5 truncate text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>

                {/* Neutral Dark Desktop Hover Overlay (zero green wash) */}
                <div className="hidden sm:absolute sm:inset-0 sm:flex sm:flex-col sm:justify-end sm:bg-black/62 sm:p-4 sm:opacity-0 sm:transition-opacity sm:duration-300 sm:group-hover:opacity-100">
                  <span className="text-[10px] font-bold tracking-[0.14em] text-[#fde047] uppercase">
                    {item.category}
                  </span>
                  <h3 className="font-display mt-1 line-clamp-2 text-sm font-semibold leading-snug text-white xl:text-[15px]">
                    {item.title}
                  </h3>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-white/90">
                    Klik lihat foto
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </button>
            ))}
          </div>

          {showViewMore && (
            <div className="mt-10 flex justify-center">
              <Link
                href="/fasilitas"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-7 py-3.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_24px_rgba(15,23,42,0.16)] transition hover:bg-slate-800 sm:text-sm"
              >
                <span>Lihat Selengkapnya</span>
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
          )}
        </div>
      </div>

      {/* Instagram-style Full-Size Lightbox Pop-up */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Tutup galeri fasilitas"
            className="fixed top-4 right-4 z-[80] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:top-6 sm:right-6"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              className="h-5 w-5"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          {/* Left Arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Foto sebelumnya"
            className="fixed top-1/2 left-3 z-[80] flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-xl transition hover:scale-105 hover:bg-white sm:left-6 sm:h-12 sm:w-12"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Foto berikutnya"
            className="fixed top-1/2 right-3 z-[80] flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-xl transition hover:scale-105 hover:bg-white sm:right-6 sm:h-12 sm:w-12"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>

          {/* Large Centered Photo Stage */}
          <div
            className="relative flex w-full max-w-6xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex max-h-[80vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-black shadow-2xl">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="h-auto max-h-[80vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Clean Bottom Caption + Dots */}
            <div className="mt-4 flex w-full flex-col items-center justify-between gap-3 px-2 text-center text-white sm:flex-row sm:text-left">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#fde047] uppercase">
                  {activeItem.category} · {activeIndex + 1}/{items.length}
                </p>
                <h3 className="font-display mt-0.5 text-lg font-semibold text-white sm:text-xl">
                  {activeItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {items.map((dot, idx) => (
                  <button
                    key={dot.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Pilih ${dot.title}`}
                    className={`h-2.5 cursor-pointer rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-7 bg-white"
                        : "w-2.5 bg-white/40 hover:bg-white/75"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
