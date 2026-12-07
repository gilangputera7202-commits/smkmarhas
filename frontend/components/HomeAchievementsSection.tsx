"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/api";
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
    id: "ach-1",
    slug: "medali-emas-lks-web-technologies-jabar-2026",
    title: "Inovasi Cloud Workshop ERP pada LKS Web Technologies",
    rankTitle: "Juara 1 · Medali Emas",
    level: "PROVINSI",
    year: 2026,
    competitionName: "Lomba Kompetensi Siswa (LKS) SMK Provinsi Jawa Barat",
    organizer: "Dinas Pendidikan Provinsi Jawa Barat",
    studentNames: "M. Rafi Pratama & Dimas Arya (XII PPLG)",
    category: "Teknologi & PPLG",
    description:
      "Meraih skor tertinggi pada perancangan arsitektur REST API aman dan antarmuka responsif modern.",
    imageUrl: "/images/pplg-hero-bg.webp",
    program: { slug: "pplg", shortName: "PPLG / RPL", code: "PPLG" },
  },
  {
    id: "ach-2",
    slug: "juara-2-kejurnas-cnc-milling-vokasi-2026",
    title: "Kompetisi Pemesinan Presisi & CAD/CAM Manufaktur Vokasi",
    rankTitle: "Juara 2 · Medali Perak",
    level: "NASIONAL",
    year: 2026,
    competitionName: "National Vocational Machining & CAD/CAM Championship",
    organizer: "Konsorsium Industri Manufaktur Nasional",
    studentNames: "Fajar Nugraha (XII Teknik Mesin)",
    category: "Manufaktur & CNC",
    description:
      "Menyelesaikan pemodelan komponen 3D dan eksekusi pemesinan presisi di bawah batas toleransi ketat.",
    imageUrl: "/images/fasilitas-bubut.webp",
    program: {
      slug: "teknik-mesin",
      shortName: "Teknik Mesin & Otomotif",
      code: "TMO",
    },
  },
  {
    id: "ach-3",
    slug: "finalis-asia-pacific-youth-app-challenge-2026",
    title: "Aplikasi Edukasi Literasi Kejuruan Interaktif",
    rankTitle: "Best Innovation Finalist",
    level: "INTERNASIONAL",
    year: 2026,
    competitionName: "Asia-Pacific Youth Digital Creator Challenge",
    organizer: "ASEAN EdTech & Youth Developer Network",
    studentNames: "Alya Zahra, Naufal Rizqullah & Tim PPLG",
    category: "Aplikasi & UI/UX",
    description:
      "Terpilih mewakili pelajar vokasi Indonesia berkat desain antarmuka inklusif berbasis web.",
    imageUrl: "/images/fasilitas-coding.webp",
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
                    <img
                      src={resolveMediaUrl(item.imageUrl)}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-xs backdrop-blur-sm">
                    {item.level} · {item.year}
                  </span>
                  <p className="absolute bottom-3 left-3.5 text-sm font-bold text-white">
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
                    {item.description}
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
