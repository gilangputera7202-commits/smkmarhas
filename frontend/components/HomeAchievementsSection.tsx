"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdaptiveCoverImage from "@/components/AdaptiveCoverImage";
import { resolveMediaUrl } from "@/lib/api";
import { stripFormattingForExcerpt } from "@/lib/editorial-utils";
import { fetchHomeBundle } from "@/lib/home-bundle";

export interface PublicAchievement {
  id: string;
  slug: string;
  title: string;
  rankTitle: string;
  level: "KABUPATEN" | "PROVINSI" | "NASIONAL" | "INTERNASIONAL";
  year: number;
  competitionName: string;
  organizer: string;
  studentNames: string;
  category: string;
  description: string;
  imageUrl: string | null;
  program?: {
    slug: string;
    shortName: string;
    code: string;
  } | null;
}

const FALLBACK_ACHIEVEMENTS: PublicAchievement[] = [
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
      "Perwakilan jurusan PPLG SMK Marhas Margahayu lolos seleksi hingga panggung LKS Nasional 2026 cabang Artificial Intelligence.",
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
      "Karya penelitian terapan berbasis kecerdasan buatan ARISA mengantar siswa SMK Marhas ke babak final OPSI Nasional 2026.",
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
      "Meraih Juara 3 se-Jawa Barat dan dana pembinaan Rp 3.000.000 melalui platform EDUNOMICS dilengkapi asisten ARTHA AI.",
    imageUrl: "/images/samples/prestasi-odc-edunomics-2025.webp",
    program: { slug: "pplg", shortName: "PPLG / RPL", code: "PPLG" },
  },
];

export default function HomeAchievementsSection() {
  const [items, setItems] = useState<PublicAchievement[]>(FALLBACK_ACHIEVEMENTS);

  useEffect(() => {
    let mounted = true;
    void fetchHomeBundle().then((bundle) => {
      const data = bundle?.featuredAchievements;
      if (mounted && data && data.length > 0) {
        setItems(data.slice(0, 3));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      id="prestasi"
      className="cv-auto bg-white py-16 text-slate-900 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 lg:px-14">
        {/* Clean Editorial Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] text-slate-500 uppercase">
              Rekam Jejak Juara
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Prestasi Siswa &amp; Sekolah
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Bukti nyata pembinaan kompetensi teknis dan karakter siswa SMK
              Marhas Margahayu di berbagai kejuaraan daerah hingga internasional.
            </p>
          </div>

          <Link
            href="/prestasi"
            prefetch={false}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-slate-900 px-6 py-3 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm md:self-auto"
          >
            <span>Lihat Seluruh Prestasi</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* 3-Card Clean White Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/prestasi/${item.slug}`}
              prefetch={false}
              className="group flex flex-col justify-between overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_8px_26px_rgba(15,23,42,0.04)] transition hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(15,23,42,0.09)]"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                  {item.imageUrl && (
                    <AdaptiveCoverImage
                      src={resolveMediaUrl(item.imageUrl)}
                      alt={item.title}
                      className="h-full w-full"
                      imgClassName="group-hover:scale-105"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 z-20 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-xs backdrop-blur-sm">
                    {item.level} · {item.year}
                  </span>
                  <p className="absolute bottom-3 left-3.5 z-20 text-sm font-bold text-white">
                    {item.rankTitle}
                  </p>
                </div>

                <div className="p-6">
                  <p className="text-xs font-semibold text-slate-500">
                    {item.program?.shortName || item.category}
                  </p>
                  <h3 className="font-display mt-1.5 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-slate-700">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-slate-500">
                    {item.competitionName}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {stripFormattingForExcerpt(item.description)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-6 py-3.5 text-xs font-semibold text-slate-900">
                <span className="truncate">
                  Peraih: <span className="font-normal text-slate-600">{item.studentNames}</span>
                </span>
                <span className="shrink-0 text-slate-900">&rarr;</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
