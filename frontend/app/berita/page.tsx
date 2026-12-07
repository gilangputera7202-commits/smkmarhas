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
import { appendFromQuery, buildFilterQuery } from "@/lib/editorial-utils";

type SortOption = "newest" | "oldest" | "popular";

type NewsArticle = {
  id: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  date: string;
  isoDate: string;
  readTime: string;
  views: number;
  image: string;
  author: string;
  authorRole: string;
  authorInitials: string;
  featured?: boolean;
};

const CATEGORIES = [
  "Semua",
  "Prestasi",
  "Teknologi & PPLG",
  "Otomotif & Mesin",
  "Kegiatan",
  "Karier & BKK",
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "popular", label: "Terpopuler" },
  { value: "oldest", label: "Terlama" },
];

const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "tim-pplg-smk-marhas-lolos-lks-nasional-ai-2026",
    title:
      "Siswa PPLG SMK Marhas Margahayu Melaju ke LKS Nasional 2026 Bidang Artificial Intelligence",
    excerpt:
      "Perwakilan jurusan Pengembangan Perangkat Lunak dan Gim SMK Marhas Margahayu berhasil menembus panggung Lomba Kompetensi Siswa (LKS) Nasional 2026 cabang Artificial Intelligence.",
    content: [
      "Jurusan Pengembangan Perangkat Lunak dan Gim (PPLG) SMK Marhas Margahayu kembali mencatatkan tonggak penting di kancah pendidikan vokasi nasional melalui kelolosan siswa terbaiknya ke Lomba Kompetensi Siswa (LKS) Nasional 2026 bidang Artificial Intelligence.",
    ],
    category: "Prestasi",
    date: "02 Nov 2026",
    isoDate: "2026-11-02",
    readTime: "5 mnt baca",
    views: 1580,
    image: "/images/samples/berita-lks-ai-nasional-2026.webp",
    author: "Redaksi Humas Marhas",
    authorRole: "Humas SMK Marhas",
    authorInitials: "HM",
    featured: true,
  },
  {
    id: "inovasi-arisa-lolos-final-opsi-nasional-umj-2026",
    title:
      "Aplikasi ARISA Karya Siswa SMK Marhas Tembus Final OPSI Nasional 2026 di Universitas Muhammadiyah Jakarta",
    excerpt:
      "Membawa riset terapan berbasis kecerdasan buatan ARISA, tim peneliti muda SMK Marhas Margahayu melaju ke babak final Olimpiade Penelitian Siswa Indonesia (OPSI) Nasional 2026.",
    content: [
      "Tim peneliti siswa SMK Marhas Margahayu resmi lolos sebagai finalis Olimpiade Penelitian Siswa Indonesia (OPSI) Nasional 2026 di Universitas Muhammadiyah Jakarta melalui inovasi ARISA.",
    ],
    category: "Teknologi & PPLG",
    date: "28 Okt 2026",
    isoDate: "2026-10-28",
    readTime: "6 mnt baca",
    views: 1420,
    image: "/images/samples/berita-opsi-arisa-2026.webp",
    author: "Tim Riset PPLG",
    authorRole: "PPLG SMK Marhas",
    authorInitials: "RP",
    featured: true,
  },
  {
    id: "edunomics-artha-ai-juara-3-odc-jawa-barat-2025",
    title:
      "EDUNOMICS & ARTHA AI Antar SMK Marhas Raih Juara 3 October Digital Creativity (ODC) 2025 Se-Jawa Barat",
    excerpt:
      "Berhadapan dengan puluhan tim SMK se-Jawa Barat, inovasi Educational Economic System lengkap dengan asisten ARTHA AI sukses membawa pulang trofi Juara 3 dan dana pembinaan Rp 3.000.000.",
    content: [
      "SMK Marhas Margahayu kembali membuktikan kualitas talenta digitalnya pada ajang October Digital Creativity (ODC) 2025 Lomba Inovasi Digital Siswa SMK Se-Jawa Barat.",
    ],
    category: "Prestasi",
    date: "20 Okt 2025",
    isoDate: "2025-10-20",
    readTime: "5 mnt baca",
    views: 1290,
    image: "/images/samples/prestasi-odc-edunomics-2025.webp",
    author: "Redaksi Humas Marhas",
    authorRole: "Humas SMK Marhas",
    authorInitials: "HM",
    featured: true,
  },
];

export default function BeritaPage() {
  const [articles, setArticles] = useState<NewsArticle[]>(NEWS_ARTICLES);
  const [heroIndex, setHeroIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [hydratedParams, setHydratedParams] = useState(false);

  const handleHydrate = useCallback((params: URLSearchParams) => {
    const k = params.get("kategori");
    const u = params.get("urut");
    const q = params.get("q");
    if (k) setActiveCategory(k);
    if (u === "oldest" || u === "popular" || u === "newest") setSortBy(u);
    if (q !== null) setSearchQuery(q);
    setHydratedParams(true);
  }, []);

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        slug: string;
        title: string;
        excerpt: string;
        content: string;
        category: string;
        publishedAt: string;
        readTime: string;
        viewsCount: number;
        imageUrl: string;
        authorName: string;
        authorRole: string;
        isFeatured: boolean;
      }>
    >("/public/news").then((data) => {
      if (!active || !data || data.length === 0) return;
      setArticles(
        data.map((row) => {
          const words = row.authorName
            .replace(/[^a-zA-Z\s]/g, "")
            .trim()
            .split(/\s+/);
          const initials = (
            (words[0]?.[0] || "H") + (words[1]?.[0] || "M")
          ).toUpperCase();
          const dt = new Date(row.publishedAt);
          return {
            id: row.slug,
            title: row.title,
            excerpt: row.excerpt,
            content: row.content
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean),
            category: row.category,
            date: dt.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            isoDate: dt.toISOString().slice(0, 10),
            readTime: row.readTime,
            views: row.viewsCount,
            image: resolveMediaUrl(row.imageUrl),
            author: row.authorName,
            authorRole: row.authorRole,
            authorInitials: initials,
            featured: row.isFeatured,
          };
        }),
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const returnQuery = useMemo(
    () =>
      buildFilterQuery(
        {
          kategori: activeCategory,
          urut: sortBy,
          q: searchQuery,
        },
        {
          kategori: "Semua",
          urut: "newest",
          q: "",
        },
      ),
    [activeCategory, sortBy, searchQuery],
  );

  useEffect(() => {
    if (!hydratedParams && !returnQuery) return;
    const nextUrl = returnQuery ? `/berita?${returnQuery}` : "/berita";
    window.history.replaceState(null, "", nextUrl);
  }, [returnQuery, hydratedParams]);

  const featuredArticles = useMemo(() => {
    const feat = articles.filter((a) => a.featured);
    return feat.length > 0 ? feat : articles.slice(0, 3);
  }, [articles]);

  const safeHeroIndex =
    featuredArticles.length > 0 ? heroIndex % featuredArticles.length : 0;
  const activeHero = featuredArticles[safeHeroIndex] ?? articles[0];
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const heroTouchStartX = useRef<number | null>(null);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    setIsHeroPaused(true);
    heroTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    const startX = heroTouchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    if (startX !== null && endX !== null && featuredArticles.length > 1) {
      const dx = endX - startX;
      if (dx < -40) {
        setHeroIndex((prev) => (prev + 1) % featuredArticles.length);
      } else if (dx > 40) {
        setHeroIndex(
          (prev) =>
            (prev - 1 + featuredArticles.length) % featuredArticles.length,
        );
      }
    }
    heroTouchStartX.current = null;
    setIsHeroPaused(false);
  };

  useEffect(() => {
    if (isHeroPaused || featuredArticles.length <= 1) return;
    const timer = setInterval(() => {
      if (!document.hidden && window.scrollY < 560) {
        setHeroIndex((prev) => (prev + 1) % featuredArticles.length);
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [isHeroPaused, featuredArticles.length]);

  const topRailStories = useMemo(() => {
    if (!activeHero) return [];
    return articles.filter((a) => a.id !== activeHero.id).slice(0, 4);
  }, [articles, activeHero]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = articles.filter((item) => {
      const matchCategory =
        activeCategory === "Semua" || item.category === activeCategory;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return a.isoDate.localeCompare(b.isoDate);
      }
      if (sortBy === "popular") {
        return b.views - a.views;
      }
      return b.isoDate.localeCompare(a.isoDate);
    });
  }, [articles, activeCategory, sortBy, searchQuery]);

  const isDefaultFeed =
    activeCategory === "Semua" &&
    sortBy === "newest" &&
    !searchQuery.trim();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <UrlFilterHydrator onHydrate={handleHydrate} />
      <Navbar variant="hero" />

      {/* Top Hero Banner Band with Original Sky & Side Models */}
      <section
        aria-label="Berita Utama"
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
              "linear-gradient(180deg, rgba(6,34,66,0.38) 0%, rgba(6,34,66,0.08) 38%, rgba(255,255,255,0.45) 82%, rgba(255,255,255,0.96) 100%)",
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
              <div className="relative min-h-[380px] w-full sm:h-[440px] lg:h-[480px]">
                <AdaptiveCoverImage
                  src={activeHero.image}
                  alt={activeHero.title}
                  priority
                  className="h-full min-h-[380px] w-full sm:h-[440px] lg:h-[480px]"
                  imgClassName="group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/30 to-black/10"
                />

                {/* Top Search Overlay Bar & Left/Right Slide Arrows inside Hero */}
                <div className="absolute top-4 right-4 left-4 z-20 flex items-center justify-between gap-3 sm:top-6 sm:right-7 sm:left-7">
                  {featuredArticles.length > 1 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex(
                            (prev) =>
                              (prev - 1 + featuredArticles.length) %
                              featuredArticles.length,
                          )
                        }
                        aria-label="Slide berita utama sebelumnya"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex(
                            (prev) => (prev + 1) % featuredArticles.length,
                          )
                        }
                        aria-label="Slide berita utama berikutnya"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <span className="hidden rounded-full bg-black/35 px-3 py-1 text-[11px] font-semibold text-white/90 tabular-nums backdrop-blur-md sm:inline-flex">
                        {safeHeroIndex + 1} / {featuredArticles.length}
                      </span>
                    </div>
                  ) : (
                    <div />
                  )}

                  <div className="relative hidden w-64 sm:block md:w-72">
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari berita atau kegiatan..."
                      aria-label="Cari berita atau kegiatan"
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

                {/* Bottom Hero Slider Content */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end p-6 sm:p-8 lg:p-9">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="max-w-xl">
                      <span className="inline-flex rounded-full bg-white/20 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                        {activeHero.category}
                      </span>

                      <h1 className="font-display mt-3.5 text-xl font-semibold leading-snug tracking-tight text-white transition-colors hover:text-white/85 sm:text-2xl lg:text-[1.85rem]">
                        <Link
                          href={appendFromQuery(
                            `/berita/${activeHero.id}`,
                            returnQuery,
                          )}
                          prefetch={false}
                        >
                          {activeHero.title}
                        </Link>
                      </h1>

                      <p className="mt-2 line-clamp-2 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">
                        {activeHero.excerpt}
                      </p>

                      <div className="mt-4 flex items-center gap-2">
                        {featuredArticles.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setHeroIndex(idx)}
                            aria-label={`Tampilkan berita utama ${idx + 1}`}
                            className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                              idx === safeHeroIndex
                                ? "w-6 bg-white"
                                : "w-2 bg-white/45 hover:bg-white/75"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white ring-1 ring-white/40 backdrop-blur-md">
                          {activeHero.authorInitials}
                        </div>
                        <span className="text-xs font-medium text-white sm:text-sm">
                          {activeHero.author}
                        </span>
                      </div>
                      <p className="text-xs text-white/80">
                        {activeHero.date} &bull; {activeHero.readTime}
                      </p>
                      <Link
                        href={appendFromQuery(
                          `/berita/${activeHero.id}`,
                          returnQuery,
                        )}
                        prefetch={false}
                        className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
                      >
                        Baca Selengkapnya
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14" />
                          <path d="m12 5 7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-14 lg:py-16">
        {/* Mobile Search + Editorial Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
              SMK Marhas Newsroom
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Berita &amp; Liputan Terkini
            </h2>
          </div>

          <div className="relative w-full sm:hidden">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita atau kegiatan..."
              aria-label="Cari berita atau kegiatan"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </div>
        </div>

        {/* Pilihan Redaksi Digest Grid (shown cleanly on default feed) */}
        {isDefaultFeed && topRailStories.length > 0 && (
          <section
            aria-label="Sorotan Redaksi"
            className="mb-10 rounded-2xl border border-slate-200 bg-[#fafaf9] p-5 sm:p-7"
          >
            <p className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
              Pilihan Redaksi
            </p>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              {topRailStories.map((story) => (
                <Link
                  key={story.id}
                  href={appendFromQuery(`/berita/${story.id}`, returnQuery)}
                  prefetch={false}
                  className="group flex items-start gap-4 rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80 transition hover:ring-slate-400"
                >
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <img
                      src={story.image}
                      alt={story.title}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                      {story.category}
                    </span>
                    <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline sm:text-[15px]">
                      {story.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {story.date} &bull; {story.readTime}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Filter Tabs & Custom Editorial Sort */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex touch-pan-x items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <EditorialSelect
            label="Urutkan"
            value={sortBy}
            options={SORT_OPTIONS}
            onChange={(val) => setSortBy(val as SortOption)}
            className="w-full sm:w-auto"
          />
        </div>

        {/* All Stories Modular Editorial Grid */}
        <div className="mt-9">
          {filteredArticles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Belum ada berita yang cocok dengan pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("Semua");
                  setSortBy("newest");
                  setSearchQuery("");
                }}
                className="mt-3 cursor-pointer rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article) => (
                <Link
                  key={article.id}
                  href={appendFromQuery(`/berita/${article.id}`, returnQuery)}
                  prefetch={false}
                  className="group flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                      <AdaptiveCoverImage
                        src={article.image}
                        alt={article.title}
                        className="h-full w-full"
                        imgClassName="group-hover:scale-105"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold tracking-wider text-slate-500 uppercase">
                        {article.category}
                      </span>
                      <span className="text-slate-400">
                        {article.date} &bull; {article.readTime}
                      </span>
                    </div>

                    <h3 className="font-display mt-2 line-clamp-2 text-lg font-bold leading-snug text-slate-900 group-hover:underline">
                      {article.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 pt-3.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                      {article.authorInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {article.author}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {article.authorRole}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <ReusableEmbedShowcase
        pageKey="berita"
        eyebrow="Reels & Video Berita"
        title="Sorotan Video & Instagram Reels Sekolah"
        subtitle="Tonton langsung dokumentasi kegiatan, prestasi, dan program unggulan SMK Marhas Margahayu."
        maxItems={6}
      />
    </div>
  );
}
