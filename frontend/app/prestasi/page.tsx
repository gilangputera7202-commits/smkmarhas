"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdaptiveCoverImage from "@/components/AdaptiveCoverImage";
import EditorialSelect from "@/components/EditorialSelect";
import type { PublicAchievement } from "@/components/HomeAchievementsSection";
import Navbar from "@/components/Navbar";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import UrlFilterHydrator from "@/components/UrlFilterHydrator";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import {
  appendFromQuery,
  buildFilterQuery,
  stripFormattingForExcerpt,
} from "@/lib/editorial-utils";
import { useSchoolSettings } from "@/lib/settings-context";

type AchievementWithCert = PublicAchievement & {
  certificateUrl?: string | null;
};

const INITIAL_ACHIEVEMENTS: AchievementWithCert[] = [
  {
    id: "ach-lks-ai-2026",
    slug: "lolos-lks-nasional-2026-artificial-intelligence",
    title: "Lolos LKS Nasional 2026 Cabang Artificial Intelligence",
    rankTitle: "Finalis LKS Nasional 2026",
    level: "NASIONAL",
    year: 2026,
    competitionName:
      "Lomba Kompetensi Siswa (LKS) Nasional Bidang Artificial Intelligence",
    organizer: "Puspresnas Kemendikdasmen RI",
    studentNames: "Tim PPLG SMK Marhas Margahayu",
    category: "Teknologi & PPLG",
    description:
      "Perwakilan jurusan PPLG SMK Marhas Margahayu lolos seleksi berjenjang hingga melaju ke ajang LKS Nasional 2026 cabang Artificial Intelligence.",
    imageUrl: "/images/samples/berita-lks-ai-nasional-2026.webp",
    program: { slug: "pplg", shortName: "PPLG / RPL", code: "PPLG" },
  },
  {
    id: "ach-opsi-arisa-2026",
    slug: "finalis-opsi-nasional-umj-2026-arisa",
    title: "Inovasi Riset ARISA Lolos Final OPSI Nasional 2026 di UMJ",
    rankTitle: "Finalis OPSI Nasional 2026",
    level: "NASIONAL",
    year: 2026,
    competitionName:
      "Olimpiade Penelitian Siswa Indonesia (OPSI) Nasional 2026",
    organizer: "Universitas Muhammadiyah Jakarta & Puspresnas",
    studentNames: "Tim Riset ARISA SMK Marhas Margahayu",
    category: "Teknologi & PPLG",
    description:
      "Tim riset siswa SMK Marhas Margahayu menembus babak final OPSI Nasional 2026 lewat karya teknologi terapan ARISA.",
    imageUrl: "/images/samples/berita-opsi-arisa-2026.webp",
    program: { slug: "pplg", shortName: "PPLG / RPL", code: "PPLG" },
  },
  {
    id: "ach-odc-2025",
    slug: "juara-3-october-digital-creativity-2025-edunomics",
    title: "EDUNOMICS (Educational Economic System) & ARTHA AI",
    rankTitle: "Juara 3 Se-Jawa Barat",
    level: "PROVINSI",
    year: 2025,
    competitionName:
      "October Digital Creativity (ODC) 2025 Lomba Inovasi Digital Siswa SMK Se-Jawa Barat",
    organizer: "Panitia ODC Jawa Barat",
    studentNames: "Tim Inovasi PPLG SMK Marhas Margahayu",
    category: "Teknologi & PPLG",
    description:
      "Meraih Juara 3 se-Jawa Barat dan dana pembinaan Rp 3.000.000 melalui platform literasi ekonomi berbasis AI EDUNOMICS dan ARTHA AI.",
    imageUrl: "/images/samples/prestasi-odc-edunomics-2025.webp",
    program: { slug: "pplg", shortName: "PPLG / RPL", code: "PPLG" },
  },
];

const LEVEL_FILTERS = [
  "Semua Tingkat",
  "INTERNASIONAL",
  "NASIONAL",
  "PROVINSI",
  "KABUPATEN",
];

const PROGRAM_OPTIONS = [
  { value: "Semua", label: "Semua Jurusan" },
  { value: "pplg", label: "PPLG / RPL" },
  { value: "teknik-mesin", label: "Teknik Mesin & Otomotif" },
];

export default function PrestasiPage() {
  const { settings } = useSchoolSettings();
  const [items, setItems] =
    useState<AchievementWithCert[]>(INITIAL_ACHIEVEMENTS);
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const heroTouchStartX = useRef<number | null>(null);
  const [level, setLevel] = useState("Semua Tingkat");
  const [programFilter, setProgramFilter] = useState("Semua");
  const [yearFilter, setYearFilter] = useState("Semua Tahun");
  const [search, setSearch] = useState("");
  const [hydratedParams, setHydratedParams] = useState(false);

  const handleHydrate = useCallback((params: URLSearchParams) => {
    const t = params.get("tingkat");
    const j = params.get("jurusan");
    const y = params.get("tahun");
    const q = params.get("q");
    if (t) setLevel(t);
    if (j) setProgramFilter(j);
    if (y) setYearFilter(y);
    if (q !== null) setSearch(q);
    setHydratedParams(true);
  }, []);

  useEffect(() => {
    let active = true;
    void publicFetch<AchievementWithCert[]>("/public/achievements").then(
      (res) => {
        if (active && res && res.length > 0) {
          setItems(res);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const returnQuery = useMemo(
    () =>
      buildFilterQuery(
        {
          tingkat: level,
          jurusan: programFilter,
          tahun: yearFilter,
          q: search,
        },
        {
          tingkat: "Semua Tingkat",
          jurusan: "Semua",
          tahun: "Semua Tahun",
          q: "",
        },
      ),
    [level, programFilter, yearFilter, search],
  );

  useEffect(() => {
    if (!hydratedParams && !returnQuery) return;
    const nextUrl = returnQuery ? `/prestasi?${returnQuery}` : "/prestasi";
    window.history.replaceState(null, "", nextUrl);
  }, [returnQuery, hydratedParams]);

  const heroSlides = useMemo(() => items.slice(0, 6), [items]);
  const safeHeroIndex =
    heroSlides.length > 0 ? heroIndex % heroSlides.length : 0;
  const activeHero = heroSlides[safeHeroIndex] ?? items[0];

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    setIsHeroPaused(true);
    heroTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    const startX = heroTouchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    if (startX !== null && endX !== null && heroSlides.length > 1) {
      const dx = endX - startX;
      if (dx < -40) {
        setHeroIndex((prev) => (prev + 1) % heroSlides.length);
      } else if (dx > 40) {
        setHeroIndex(
          (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
        );
      }
    }
    heroTouchStartX.current = null;
    setIsHeroPaused(false);
  };

  useEffect(() => {
    if (isHeroPaused || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      if (!document.hidden && window.scrollY < 560) {
        setHeroIndex((prev) => (prev + 1) % heroSlides.length);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [isHeroPaused, heroSlides.length]);

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(items.map((item) => item.year))).sort(
      (a, b) => b - a,
    );
    return [
      { value: "Semua Tahun", label: "Semua Tahun" },
      ...years.map((yr) => ({ value: String(yr), label: String(yr) })),
    ];
  }, [items]);

  const stats = useMemo(() => {
    const highLevel = items.filter(
      (i) => i.level === "NASIONAL" || i.level === "INTERNASIONAL",
    ).length;
    const latestYear =
      items.length > 0 ? Math.max(...items.map((i) => i.year)) : 2026;
    return { total: items.length, highLevel, latestYear };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (level !== "Semua Tingkat" && item.level !== level) return false;
      if (programFilter !== "Semua" && item.program?.slug !== programFilter) {
        return false;
      }
      if (yearFilter !== "Semua Tahun" && String(item.year) !== yearFilter) {
        return false;
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.studentNames.toLowerCase().includes(q) ||
          item.competitionName.toLowerCase().includes(q) ||
          item.rankTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, level, programFilter, yearFilter, search]);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <UrlFilterHydrator onHydrate={handleHydrate} />
      <Navbar variant="hero" />

      {/* Top Interactive Hero Carousel Band (Sky Clouds + Side Models + Prev/Next Buttons) */}
      <section
        aria-label="Sorotan Prestasi Siswa"
        className="relative overflow-hidden border-b border-slate-200/80 bg-[#0a3c6b] pt-24 pb-0 sm:pt-28 lg:pt-32"
      >
        <img
          src="/images/hero-sky-bg.webp"
          alt="Langit biru SMK Marhas Margahayu"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,34,66,0.38) 0%, rgba(6,34,66,0.08) 38%, rgba(250,250,249,0.5) 82%, rgba(250,250,249,0.98) 100%)",
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-10 hidden xl:left-4 xl:block 2xl:left-16"
        >
          <img
            src="/images/model-left.webp"
            alt="Siswi SMK Marhas Margahayu"
            decoding="async"
            className="h-[460px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.28)] 2xl:h-[520px]"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-10 hidden xl:right-4 xl:block 2xl:right-16"
        >
          <img
            src="/images/model-right.webp"
            alt="Siswi SMK Marhas Margahayu"
            decoding="async"
            className="h-[460px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.28)] 2xl:h-[520px]"
          />
        </div>

        {activeHero && (
          <div className="relative z-20 mx-auto max-w-[1280px] px-5 pb-12 sm:px-8 sm:pb-14">
            <div
              onMouseEnter={() => setIsHeroPaused(true)}
              onMouseLeave={() => setIsHeroPaused(false)}
              onTouchStart={handleHeroTouchStart}
              onTouchEnd={handleHeroTouchEnd}
              className="group relative touch-pan-y overflow-hidden rounded-[22px] bg-neutral-900 shadow-[0_20px_50px_rgba(15,23,42,0.12)] sm:rounded-[26px]"
            >
              <div className="relative min-h-[380px] w-full sm:h-[440px] lg:h-[470px]">
                {activeHero.imageUrl && (
                  <AdaptiveCoverImage
                    src={resolveMediaUrl(activeHero.imageUrl)}
                    alt={activeHero.title}
                    priority
                    className="h-full min-h-[380px] w-full sm:h-[440px] lg:h-[470px]"
                    imgClassName="group-hover:scale-[1.02]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/15"
                />

                {/* Top Left/Right Arrows & Search */}
                <div className="absolute top-4 right-4 left-4 z-20 flex items-center justify-between gap-3 sm:top-6 sm:right-7 sm:left-7">
                  {heroSlides.length > 1 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex(
                            (prev) =>
                              (prev - 1 + heroSlides.length) %
                              heroSlides.length,
                          )
                        }
                        aria-label="Prestasi sebelumnya"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex((prev) => (prev + 1) % heroSlides.length)
                        }
                        aria-label="Prestasi berikutnya"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <span className="hidden rounded-full bg-black/35 px-3 py-1 text-[11px] font-semibold text-white/90 tabular-nums backdrop-blur-md sm:inline-flex">
                        {safeHeroIndex + 1} / {heroSlides.length}
                      </span>
                    </div>
                  ) : (
                    <div />
                  )}

                  <div className="relative hidden w-64 sm:block md:w-72">
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari juara, lomba, karya..."
                      aria-label="Cari prestasi siswa"
                      className="w-full rounded-xl border border-white/25 bg-white/15 py-2 pr-10 pl-4 text-xs text-white placeholder:text-white/75 backdrop-blur-md transition focus:border-white/50 focus:bg-white/20 focus:outline-none sm:text-sm"
                    />
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/80"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                  </div>
                </div>

                {/* Bottom Slide Content */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end p-6 sm:p-8 lg:p-9">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase backdrop-blur-md">
                          {activeHero.level} · {activeHero.year}
                        </span>
                        <span className="inline-flex rounded-full bg-amber-400/25 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                          {activeHero.rankTitle}
                        </span>
                      </div>

                      <h1 className="font-display mt-3 text-xl font-semibold leading-snug tracking-tight text-white hover:text-white/85 sm:text-2xl lg:text-[1.85rem]">
                        <Link
                          href={appendFromQuery(
                            `/prestasi/${activeHero.slug}`,
                            returnQuery,
                          )}
                          prefetch={false}
                        >
                          {activeHero.title}
                        </Link>
                      </h1>

                      <p className="mt-2 line-clamp-2 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
                        {stripFormattingForExcerpt(activeHero.description)}
                      </p>

                      {heroSlides.length > 1 && (
                        <div className="mt-4 flex items-center gap-2">
                          {heroSlides.map((slide, idx) => (
                            <button
                              key={slide.id}
                              type="button"
                              onClick={() => setHeroIndex(idx)}
                              aria-label={`Tampilkan prestasi ${idx + 1}`}
                              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                                idx === safeHeroIndex
                                  ? "w-6 bg-white"
                                  : "w-2 bg-white/45 hover:bg-white/75"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                      <p className="text-xs font-medium text-white/85">
                        {activeHero.studentNames}
                      </p>
                      <Link
                        href={appendFromQuery(
                          `/prestasi/${activeHero.slug}`,
                          returnQuery,
                        )}
                        prefetch={false}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
                      >
                        Lihat Detail Prestasi &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Ringkasan Statistik Langsung */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-xs shadow-2xs">
          <div>
            <p className="font-semibold text-slate-800">
              Arsip Penghargaan &amp; Karya Juara Siswa SMK Marhas Margahayu
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="text-slate-400">Total Tercatat: </span>
              <strong className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {stats.total} Prestasi
              </strong>
            </div>
            <div>
              <span className="text-slate-400">Nasional &amp; Global: </span>
              <strong className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {stats.highLevel} Penghargaan
              </strong>
            </div>
            <div>
              <span className="text-slate-400">Terbaru: </span>
              <strong className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {stats.latestYear}
              </strong>
            </div>
            <a
              href={settings.spmb_config.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 font-semibold text-white transition hover:bg-slate-800"
            >
              Daftar Jalur Prestasi
            </a>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="space-y-4 border-b border-slate-200 pb-6">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div className="flex touch-pan-x items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {LEVEL_FILTERS.map((lvl) => {
                const active = level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <EditorialSelect
                label="Jurusan"
                value={programFilter}
                options={PROGRAM_OPTIONS}
                onChange={setProgramFilter}
                className="w-full sm:w-auto"
              />
              <EditorialSelect
                label="Tahun"
                value={yearFilter}
                options={yearOptions}
                onChange={setYearFilter}
                className="w-full sm:w-auto"
              />
              <div className="relative w-full sm:w-64">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari juara, nama siswa, lomba..."
                  aria-label="Cari prestasi siswa"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none sm:text-[13px]"
                />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Belum ada data prestasi yang sesuai dengan filter pilihan Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setLevel("Semua Tingkat");
                setProgramFilter("Semua");
                setYearFilter("Semua Tahun");
                setSearch("");
              }}
              className="mt-3 cursor-pointer rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <Link
                key={item.id}
                href={appendFromQuery(`/prestasi/${item.slug}`, returnQuery)}
                prefetch={false}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_22px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)]"
              >
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {item.imageUrl && (
                      <AdaptiveCoverImage
                        src={resolveMediaUrl(item.imageUrl)}
                        alt={item.title}
                        className="h-full w-full"
                        imgClassName="group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold tracking-wider text-slate-500 uppercase">
                        {item.program?.shortName || item.category}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-700 tabular-nums">
                        {item.level} · {item.year}
                      </span>
                    </div>

                    <p className="mt-3 text-xs font-bold tracking-wide text-amber-700 uppercase">
                      {item.rankTitle}
                    </p>
                    <h3 className="font-display mt-1 text-lg font-bold leading-snug text-slate-900 group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-slate-500">
                      {item.competitionName}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {stripFormattingForExcerpt(item.description)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-6 py-4 text-xs">
                  <span className="truncate text-slate-600">
                    <strong className="font-semibold text-slate-900">
                      Peraih:{" "}
                    </strong>
                    {item.studentNames}
                  </span>
                  <span className="shrink-0 font-bold text-slate-900">
                    Detail &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <ReusableEmbedShowcase
        pageKey="prestasi"
        eyebrow="Instagram Reels & Video"
        title="Dokumentasi Prestasi & Inovasi Siswa"
        subtitle="Cuplikan perjalanan siswa SMK Marhas Margahayu di berbagai kompetisi."
      />
    </div>
  );
}
