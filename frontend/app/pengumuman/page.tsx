"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdaptiveCoverImage from "@/components/AdaptiveCoverImage";
import EditorialSelect from "@/components/EditorialSelect";
import Navbar from "@/components/Navbar";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import UrlFilterHydrator from "@/components/UrlFilterHydrator";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import {
  appendFromQuery,
  buildFilterQuery,
  formatEditorialDate,
  getAnnouncementCoverImage,
} from "@/lib/editorial-utils";

interface AnnouncementRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: "SPMB" | "AKADEMIK" | "BKK" | "PRESTASI" | "UMUM";
  priority: "NORMAL" | "IMPORTANT" | "URGENT";
  isPinned: boolean;
  imageUrl?: string | null;
  attachmentUrl: string | null;
  attachmentLabel: string | null;
  publishedAt: string;
}

const FALLBACK_ROWS: AnnouncementRow[] = [
  {
    id: "ann-spmb-2027",
    slug: "spmb-smk-marhas-2027-2028-diskon-25-persen-gelombang-1",
    title:
      "SPMB SMK Marhas Margahayu 2027/2028 Resmi Dibuka: Potongan 25% Biaya Pendidikan Gelombang 1",
    summary:
      "Pendaftaran Murid Baru SMK Pusat Keunggulan tahun ajaran 2027/2028 untuk jurusan PPLG dan Teknik Mesin Plus Otomotif resmi dibuka dengan promo potongan 25% di Gelombang 1.",
    content:
      "Panitia SPMB SMK Marhas Margahayu resmi membuka pendaftaran peserta didik baru tahun ajaran 2027/2028 secara daring melalui spmb.smkmarhas.sch.id maupun layanan langsung di kampus.",
    category: "SPMB",
    priority: "URGENT",
    isPinned: true,
    imageUrl: "/images/samples/pengumuman-spmb-2027-gelombang-1.webp",
    attachmentUrl: "https://spmb.smkmarhas.sch.id/",
    attachmentLabel: "Daftar Online SPMB SMK Marhas",
    publishedAt: "2026-11-25T08:00:00Z",
  },
  {
    id: "ann-back-to-school-2026",
    slug: "back-to-school-awal-masuk-semester-genap-12-januari-2026",
    title:
      "Back To School: Awal Masuk Kegiatan Belajar Semester Genap Dimulai 12 Januari 2026",
    summary:
      "Seluruh peserta didik kelas X, XI, dan XII SMK Marhas Margahayu mulai mengikuti kegiatan belajar mengajar efektif semester genap pada Senin, 12 Januari 2026.",
    content:
      "Mengawali semester genap tahun pelajaran 2025/2026, seluruh siswa SMK Marhas Margahayu diharapkan hadir tepat waktu mengenakan seragam lengkap dan perlengkapan praktik sesuai jadwal jurusan masing-masing.",
    category: "AKADEMIK",
    priority: "IMPORTANT",
    isPinned: true,
    imageUrl: "/images/samples/pengumuman-back-to-school-2026.webp",
    attachmentUrl: null,
    attachmentLabel: null,
    publishedAt: "2026-01-08T08:00:00Z",
  },
];

const CATEGORIES = ["Semua", "SPMB", "AKADEMIK", "BKK", "PRESTASI", "UMUM"];

const PRIORITY_OPTIONS = [
  { value: "Semua", label: "Semua Prioritas" },
  { value: "URGENT", label: "Mendesak / Segera" },
  { value: "IMPORTANT", label: "Penting" },
  { value: "NORMAL", label: "Informasi Umum" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
];

const PRIORITY_BADGE: Record<
  AnnouncementRow["priority"],
  { label: string; style: string }
> = {
  URGENT: {
    label: "SEGERA",
    style: "bg-rose-50 text-rose-700 border border-rose-200",
  },
  IMPORTANT: {
    label: "PENTING",
    style: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  NORMAL: {
    label: "EDARAN",
    style: "bg-slate-100 text-slate-600 border border-slate-200",
  },
};

export default function PengumumanPage() {
  const [items, setItems] = useState<AnnouncementRow[]>(FALLBACK_ROWS);
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const heroTouchStartX = useRef<number | null>(null);
  const [category, setCategory] = useState("Semua");
  const [priorityFilter, setPriorityFilter] = useState("Semua");
  const [sortBy, setSortBy] = useState("newest");
  const [query, setQuery] = useState("");
  const [hydratedParams, setHydratedParams] = useState(false);

  const handleHydrate = useCallback((params: URLSearchParams) => {
    const k = params.get("kategori");
    const p = params.get("prioritas");
    const u = params.get("urut");
    const q = params.get("q");
    if (k) setCategory(k);
    if (p) setPriorityFilter(p);
    if (u) setSortBy(u);
    if (q !== null) setQuery(q);
    setHydratedParams(true);
  }, []);

  useEffect(() => {
    let active = true;
    void publicFetch<AnnouncementRow[]>("/public/announcements").then((res) => {
      if (active && res && res.length > 0) {
        setItems(res);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const returnQuery = useMemo(
    () =>
      buildFilterQuery(
        {
          kategori: category,
          prioritas: priorityFilter,
          urut: sortBy,
          q: query,
        },
        {
          kategori: "Semua",
          prioritas: "Semua",
          urut: "newest",
          q: "",
        },
      ),
    [category, priorityFilter, sortBy, query],
  );

  useEffect(() => {
    if (!hydratedParams && !returnQuery) return;
    const nextUrl = returnQuery ? `/pengumuman?${returnQuery}` : "/pengumuman";
    window.history.replaceState(null, "", nextUrl);
  }, [returnQuery, hydratedParams]);

  const heroSlides = useMemo(() => {
    const pinned = items.filter((i) => i.isPinned || i.priority === "URGENT");
    return pinned.length >= 2 ? pinned.slice(0, 5) : items.slice(0, 5);
  }, [items]);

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
    }, 5200);
    return () => clearInterval(timer);
  }, [isHeroPaused, heroSlides.length]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: items.length };
    for (const row of items) {
      counts[row.category] = (counts[row.category] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (category !== "Semua" && item.category !== category) return false;
      if (priorityFilter !== "Semua" && item.priority !== priorityFilter) {
        return false;
      }
      if (q) {
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return a.publishedAt.localeCompare(b.publishedAt);
      }
      return b.publishedAt.localeCompare(a.publishedAt);
    });
  }, [items, category, priorityFilter, sortBy, query]);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <UrlFilterHydrator onHydrate={handleHydrate} />
      <Navbar variant="hero" />

      {/* Top Interactive Hero Carousel Band (Sky Clouds + Side Models + Prev/Next Buttons) */}
      <section
        aria-label="Pengumuman Utama Sekolah"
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
                <AdaptiveCoverImage
                  src={
                    resolveMediaUrl(activeHero.imageUrl) ||
                    getAnnouncementCoverImage(activeHero.category)
                  }
                  alt={activeHero.title}
                  priority
                  className="h-full min-h-[380px] w-full sm:h-[440px] lg:h-[470px]"
                  imgClassName="group-hover:scale-[1.02]"
                />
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
                        aria-label="Pengumuman sebelumnya"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex((prev) => (prev + 1) % heroSlides.length)
                        }
                        aria-label="Pengumuman berikutnya"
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
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Cari pengumuman resmi..."
                      aria-label="Cari pengumuman resmi"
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
                          {activeHero.category}
                        </span>
                        <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white/95 backdrop-blur-md">
                          {PRIORITY_BADGE[activeHero.priority].label}
                        </span>
                      </div>

                      <h1 className="font-display mt-3 text-xl font-semibold leading-snug tracking-tight text-white hover:text-white/85 sm:text-2xl lg:text-[1.85rem]">
                        <Link
                          href={appendFromQuery(
                            `/pengumuman/${activeHero.slug}`,
                            returnQuery,
                          )}
                          prefetch={false}
                        >
                          {activeHero.title}
                        </Link>
                      </h1>

                      <p className="mt-2 line-clamp-2 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
                        {activeHero.summary}
                      </p>

                      {heroSlides.length > 1 && (
                        <div className="mt-4 flex items-center gap-2">
                          {heroSlides.map((slide, idx) => (
                            <button
                              key={slide.id}
                              type="button"
                              onClick={() => setHeroIndex(idx)}
                              aria-label={`Tampilkan pengumuman ${idx + 1}`}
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
                      <p className="text-xs text-white/80">
                        {formatEditorialDate(activeHero.publishedAt)}
                      </p>
                      <Link
                        href={appendFromQuery(
                          `/pengumuman/${activeHero.slug}`,
                          returnQuery,
                        )}
                        prefetch={false}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
                      >
                        Baca Edaran Lengkap &rarr;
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
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
              Informasi Resmi Sekolah
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Papan Pengumuman &amp; Edaran Akademik
            </h2>
          </div>
          <Link
            href="/kontak"
            prefetch={false}
            className="text-xs font-semibold text-slate-600 underline underline-offset-4 hover:text-slate-950"
          >
            Butuh verifikasi surat resmi? Hubungi Sekretariat
          </Link>
        </div>

        {/* Interactive Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex touch-pan-x items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <EditorialSelect
              label="Prioritas"
              value={priorityFilter}
              options={PRIORITY_OPTIONS}
              onChange={setPriorityFilter}
              className="w-full sm:w-auto"
            />
            <EditorialSelect
              label="Urutkan"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={setSortBy}
              className="w-full sm:w-auto"
            />
            <div className="relative w-full sm:w-64">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari pengumuman..."
                aria-label="Cari pengumuman"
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

        {/* Press Archive Ledger Rows */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Tidak ditemukan pengumuman yang sesuai dengan filter pilihan Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("Semua");
                setPriorityFilter("Semua");
                setSortBy("newest");
                setQuery("");
              }}
              className="mt-3 cursor-pointer rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {filtered.map((item) => (
              <Link
                key={item.id}
                href={appendFromQuery(`/pengumuman/${item.slug}`, returnQuery)}
                prefetch={false}
                className="group flex flex-col gap-5 p-5 transition-colors hover:bg-slate-50/90 sm:flex-row sm:items-center sm:justify-between sm:p-7"
              >
                <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-44">
                  <img
                    src={
                      resolveMediaUrl(item.imageUrl) ||
                      getAnnouncementCoverImage(item.category)
                    }
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <time
                      dateTime={item.publishedAt}
                      className="font-semibold text-slate-500 tabular-nums"
                    >
                      {formatEditorialDate(item.publishedAt, "short")}
                    </time>
                    <span className="text-slate-300">&bull;</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-700 uppercase">
                      {item.category}
                    </span>
                    {item.priority !== "NORMAL" && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${PRIORITY_BADGE[item.priority].style}`}
                      >
                        {PRIORITY_BADGE[item.priority].label}
                      </span>
                    )}
                    {item.isPinned && (
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        Disematkan
                      </span>
                    )}
                    {item.attachmentUrl && (
                      <span className="text-[11px] font-medium text-slate-500">
                        Lampiran: {item.attachmentLabel || "Dokumen Resmi"}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-1.5 text-base font-bold leading-snug text-slate-900 group-hover:underline sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center self-start pt-1 text-xs font-bold text-slate-900 sm:self-center">
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 transition group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white">
                    Baca Edaran &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <ReusableEmbedShowcase
        pageKey="pengumuman"
        eyebrow="Instagram Reels & Video"
        title="Informasi Resmi & SPMB SMK Marhas"
        subtitle="Cuplikan informasi terbaru dan pendaftaran SPMB dari @marhasupdate."
      />
    </div>
  );
}
