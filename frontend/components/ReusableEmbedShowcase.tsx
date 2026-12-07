"use client";

import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import MediaEmbedPlayer, {
  type PublicMediaEmbedItem,
} from "@/components/MediaEmbedPlayer";
import { publicFetch } from "@/lib/api";

export const EMBED_TARGET_PAGE_OPTIONS = [
  { key: "home", label: "Beranda (/)" },
  { key: "berita", label: "Berita & Blog (/berita)" },
  { key: "pengumuman", label: "Pengumuman (/pengumuman)" },
  { key: "prestasi", label: "Prestasi Siswa (/prestasi)" },
  { key: "jurusan-pplg", label: "Jurusan PPLG (/jurusan/pplg)" },
  {
    key: "jurusan-teknik-mesin",
    label: "Jurusan Teknik Mesin (/jurusan/teknik-mesin)",
  },
  { key: "bursa-kerja", label: "Bursa Kerja BKK (/bursa-kerja)" },
  { key: "ekstrakurikuler", label: "Ekstrakurikuler (/ekstrakurikuler)" },
  { key: "fasilitas", label: "Fasilitas & Bengkel (/fasilitas)" },
  { key: "galeri", label: "Galeri Sekolah (/galeri)" },
  { key: "guru-staf", label: "Guru & Staf (/guru-staf)" },
] as const;

interface ReusableEmbedShowcaseProps {
  pageKey: (typeof EMBED_TARGET_PAGE_OPTIONS)[number]["key"];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  maxItems?: number;
  className?: string;
}

export default function ReusableEmbedShowcase({
  pageKey,
  eyebrow = "Instagram Reels & Video",
  title = "Dokumentasi Kegiatan @marhasupdate",
  subtitle = "Tonton langsung cuplikan kegiatan, prestasi, dan program SMK Marhas Margahayu.",
  maxItems = 6,
  className = "",
}: ReusableEmbedShowcaseProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [embeds, setEmbeds] = useState<PublicMediaEmbedItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Defer API fetch & iframe mounting until visitor scrolls close to this section
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(id);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: "250px 0px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!inView) return;
    let active = true;
    publicFetch<PublicMediaEmbedItem[]>(
      `/public/embeds?page=${encodeURIComponent(pageKey)}`,
    )
      .then((rows) => {
        if (!active) return;
        setEmbeds(Array.isArray(rows) ? rows.slice(0, maxItems) : []);
      })
      .catch(() => {
        if (!active) return;
        setEmbeds([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [inView, pageKey, maxItems]);

  const scrollRail = (direction: "prev" | "next") => {
    const rail = railRef.current;
    if (!rail) return;
    const step = Math.min(rail.clientWidth * 0.8, 520);
    rail.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  if (!inView || !loaded) {
    return <div ref={sentinelRef} className="h-1 w-full" aria-hidden="true" />;
  }

  if (embeds.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      style={{ contentVisibility: "auto", containIntrinsicSize: "780px" }}
      className={`border-t border-slate-200/80 bg-white py-14 sm:py-16 ${className}`}
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Plain, Clean Editorial Header (No green pill, no star icon, no gradient) */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
              {eyebrow}
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              {subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {embeds.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollRail("prev")}
                  aria-label="Geser ke reels sebelumnya"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-900 hover:text-slate-950"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail("next")}
                  aria-label="Geser ke reels berikutnya"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-900 hover:text-slate-950"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <a
              href="https://www.instagram.com/marhasupdate/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-950"
            >
              @marhasupdate
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Large Portrait Reels Horizontal Rail (~1.5 reels visible, built for watching) */}
        <div
          ref={railRef}
          className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:thin]"
        >
          {embeds.map((item) => (
            <article
              key={item.id}
              className="w-[78vw] max-w-[460px] min-w-[300px] shrink-0 snap-start sm:w-[440px] lg:w-[480px]"
            >
              <MediaEmbedPlayer
                sourceUrl={item.sourceUrl}
                title={item.title}
                thumbnailUrl={item.thumbnailUrl}
              />
              <div className="mt-3 px-0.5">
                <h3 className="font-display line-clamp-2 text-base font-bold leading-snug text-slate-900">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {item.caption}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
