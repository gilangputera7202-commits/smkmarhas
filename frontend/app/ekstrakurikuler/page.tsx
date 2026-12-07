"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";
import {
  EKSKUL_FALLBACK_RECORDS,
  type ExtracurricularRecord,
  resolveEkskulImage,
  slugifyEkskul,
} from "@/lib/extracurriculars-data";
import { cn } from "@/lib/utils";

export default function EkstrakurikulerPage() {
  const [items, setItems] = useState<ExtracurricularRecord[]>(
    EKSKUL_FALLBACK_RECORDS,
  );
  const [activeCategory, setActiveCategory] = useState("Semua");

  useEffect(() => {
    let active = true;
    void publicFetch<ExtracurricularRecord[]>("/public/extracurriculars").then(
      (data) => {
        if (active && data && data.length > 0) {
          const mapped = data.map((d) => ({
            ...d,
            slug: d.slug || slugifyEkskul(d.title),
            imageUrl: resolveEkskulImage(d.slug, d.imageUrl),
          }));
          setItems(mapped);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["Semua", ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCategory === "Semua") return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      {/* Top Hero */}
      <SubpageHeroBanner
        badge="Minat & Bakat Siswa"
        title="Ekstrakurikuler & Pengembangan Karakter"
        subtitle="Beragam kegiatan organisasi, teknologi, olahraga, dan seni untuk mengasah potensi siswa di luar jam pelajaran."
        image="/images/fasilitas-kampus.webp"
        imageAlt="Kegiatan ekstrakurikuler SMK Marhas Margahayu"
        metaTitle={`${items.length}+ Pilihan Ekstrakurikuler`}
        metaSub="Aktif Sepanjang Tahun Ajaran"
        ctaLabel="Gabung Bersama Kami"
        ctaHref="/kontak"
      />

      <main className="w-full overflow-x-clip py-14 sm:py-16 lg:pb-24">
        {/* Top Filter Bar (Aligned cleanly with page container) */}
        <div className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                Daftar Ekstrakurikuler
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Klik foto kegiatan di bawah untuk membuka halaman rincian ekstrakurikuler.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                    activeCategory === cat
                      ? "bg-[#007cc3] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Full-Width Stretched Clickable Photo Showcase (Outer Edge Strip 01, 02, ... + Edge-to-Edge Banner) */}
        <div className="mt-10 space-y-8 sm:mt-14 sm:space-y-12 lg:space-y-14">
          {filtered.map((item, idx) => {
            const isNumLeft = idx % 2 === 0;
            const num = `0${idx + 1}`.slice(-2);
            const itemSlug = item.slug || slugifyEkskul(item.title);

            return (
              <Link
                key={item.id || itemSlug}
                href={`/ekstrakurikuler/${itemSlug}?from=ekstrakurikuler`}
                aria-label={`${num} - ${item.title}, lihat rincian ekstrakurikuler`}
                className="group/row flex w-full items-stretch focus:outline-none"
              >
                {/* Leftmost Outermost Edge Strip ("01", "03", ...) */}
                {isNumLeft && (
                  <div className="flex w-13 shrink-0 flex-col items-center justify-between py-2 sm:w-16 lg:w-22 xl:w-26">
                    <span className="font-display text-2xl leading-none font-black tracking-tighter text-[#0b2340]/35 transition-colors duration-300 group-hover/row:text-[#007cc3] sm:text-3xl lg:text-[2.6rem]">
                      {num}
                    </span>
                    <span
                      aria-hidden="true"
                      className="my-3 w-px flex-1 bg-slate-200 transition-colors duration-300 group-hover/row:bg-[#007cc3]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#007cc3]/35 transition-colors duration-300 group-hover/row:bg-[#007cc3]"
                    />
                  </div>
                )}

                {/* Stretched Monumental Edge-to-Edge Banner Image */}
                <div
                  className={cn(
                    "relative min-w-0 flex-1 overflow-hidden bg-slate-100 shadow-[0_22px_55px_rgba(11,35,64,0.12)]",
                    isNumLeft
                      ? "rounded-l-[20px] rounded-r-none sm:rounded-l-[28px]"
                      : "rounded-l-none rounded-r-[20px] sm:rounded-r-[28px]",
                  )}
                >
                  <div className="h-[230px] w-full overflow-hidden sm:h-[310px] lg:h-[380px] xl:h-[430px]">
                    <img
                      src={resolveMediaUrl(item.imageUrl)}
                      alt={item.title}
                      loading={idx < 2 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/row:scale-[1.03]"
                    />
                  </div>

                  {/* Subtle Contrast Scrim on Banner */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#051222]/85 via-[#051222]/20 to-transparent"
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 text-white sm:p-8 lg:p-10">
                    <div>
                      <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-sky-300 uppercase sm:text-xs">
                        {item.category}
                      </p>
                      <h3 className="font-display mt-1 text-xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
                        {item.title}
                      </h3>
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all duration-300 group-hover/row:border-[#d8f664] group-hover/row:bg-white group-hover/row:text-[#0b2340]">
                      <span>Lihat Rincian</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/row:translate-x-1" />
                    </span>
                  </div>
                </div>

                {/* Rightmost Outermost Edge Strip ("02", "04", ...) */}
                {!isNumLeft && (
                  <div className="flex w-13 shrink-0 flex-col items-center justify-between py-2 sm:w-16 lg:w-22 xl:w-26">
                    <span className="font-display text-2xl leading-none font-black tracking-tighter text-[#0b2340]/35 transition-colors duration-300 group-hover/row:text-[#007cc3] sm:text-3xl lg:text-[2.6rem]">
                      {num}
                    </span>
                    <span
                      aria-hidden="true"
                      className="my-3 w-px flex-1 bg-slate-200 transition-colors duration-300 group-hover/row:bg-[#007cc3]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#007cc3]/35 transition-colors duration-300 group-hover/row:bg-[#007cc3]"
                    />
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </main>

      <ReusableEmbedShowcase
        pageKey="ekstrakurikuler"
        eyebrow="Reels Ekstrakurikuler & Kreativitas"
        title="Keseruan Ajang Bakat & Kegiatan Kesiswaan"
        subtitle="Cuplikan festival seni, literasi, lomba kreatif, dan ekstrakurikuler SMK Marhas Margahayu."
      />
    </div>
  );
}
