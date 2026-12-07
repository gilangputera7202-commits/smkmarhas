"use client";

import { useEffect, useMemo, useState } from "react";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";

type FacilityCategory =
  | "Semua"
  | "Lab PPLG & IT"
  | "Bengkel Mesin & Otomotif"
  | "Sarana Kampus";

type FacilityDetail = {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  capacity: string;
  image: string;
};

const CATEGORIES: FacilityCategory[] = [
  "Semua",
  "Lab PPLG & IT",
  "Bengkel Mesin & Otomotif",
  "Sarana Kampus",
];

const FACILITY_ITEMS: FacilityDetail[] = [
  {
    id: "lab-rpl-coding",
    category: "Lab PPLG & IT",
    title: "Laboratorium Coding & Rekayasa Perangkat Lunak",
    subtitle: "Standar Kerja Developer Industri Modern",
    description:
      "Ruang praktik utama jurusan Pengembangan Perangkat Lunak dan Gim (PPLG) yang dilengkapi perangkat komputer berperforma tinggi, koneksi internet fiber dedicated, serta proyektor interaktif untuk sesi live coding, pengujian API, hingga pengembangan gim 2D/3D.",
    specs: [
      "36 Unit PC Workstation Dual-Display Ready",
      "Jaringan Fiber Optik & Server Lokal Praktik",
      "Pendingin Ruangan Penuh & Tata Akustik Nyaman",
    ],
    capacity: "36 Siswa / Sesi",
    image: "/images/fasilitas-coding.webp",
  },
  {
    id: "lab-pplg-kolaborasi",
    category: "Lab PPLG & IT",
    title: "Studio Desain UI/UX & Kolaborasi Proyek",
    subtitle: "Ruang Project-Based Learning & Kelas Industri",
    description:
      "Dirancang untuk diskusi tim proyek perangkat lunak, perancangan antarmuka digital (UI/UX), presentasi purwarupa aplikasi di depan mentor industri, dan pembinaan peserta Lomba Kompetensi Siswa (LKS).",
    specs: [
      "Area Kerja Tim Kolaboratif & Whiteboard Dinding",
      "Perangkat Uji Coba Aplikasi Mobile & Web",
      "Akses Repository & Simulasi Deployment Cloud",
    ],
    capacity: "30 Siswa / Sesi",
    image: "/images/fasilitas-coding.webp",
  },
  {
    id: "bengkel-bubut-cnc",
    category: "Bengkel Mesin & Otomotif",
    title: "Workshop Mesin Bubut, Frais & Pemesinan Presisi",
    subtitle: "Praktik Manufaktur Berstandar Keselamatan K3",
    description:
      "Fasilitas inti program Teknik Mesin Plus Otomotif berisi jajaran mesin bubut konvensional, mesin frais, gerinda datar, dan alat ukur presisi seperti mikrometer serta dial indicator guna melatih ketelitian komponen manufaktur.",
    specs: [
      "Unit Mesin Bubut & Frais Industri Terkalibrasi",
      "Meja Kerja Metrologi & Alat Ukur Presisi Lengkap",
      "Penerapan Marka Lantai & APD K3 Bengkel Penuh",
    ],
    capacity: "24 Siswa / Sesi",
    image: "/images/fasilitas-bubut.webp",
  },
  {
    id: "bengkel-otomotif-injeksi",
    category: "Bengkel Mesin & Otomotif",
    title: "Bengkel Praktik Otomotif & Diagnostik Injeksi",
    subtitle: "Perawatan Berkala & Sistem Kelistrikan Kendaraan",
    description:
      "Menyediakan stall servis kendaraan, unit mesin trainer injeksi elektronik (EFI/PGM-FI), scanner diagnostik komputer, serta perlengkapan overhoul mekanik agar siswa terbiasa bekerja layaknya mekanik bengkel resmi.",
    specs: [
      "Stall Servis Berkala & Tool Cabinet Standar Bengkel",
      "Alat Diagnostik Sistem Injeksi & Kelistrikan",
      "Area Uji Performa & Keselamatan Kerja Terstandar",
    ],
    capacity: "24 Siswa / Sesi",
    image: "/images/tmo-hero-bg.webp",
  },
  {
    id: "gedung-utama-kampus",
    category: "Sarana Kampus",
    title: "Gedung Utama & Ruang Belajar Nyaman",
    subtitle: "Lingkungan Akademik Asri & Tertib",
    description:
      "Kompleks bangunan utama SMK Marhas Margahayu menghadirkan ruang kelas terang dengan ventilasi alami dan proyektor LCD, ruang layanan administrasi terpadu, serta pusat informasi SPMB dan Bursa Kerja Khusus.",
    specs: [
      "Ruang Kelas Berproyektor & Audio Pembelajaran",
      "Ruang Layanan SPMB, Hubin, & Konseling Siswa",
      "Sistem Keamanan & Kebersihan Sekolah Berkelanjutan",
    ],
    capacity: "Seluruh Warga Sekolah",
    image: "/images/hero-marhas-bg.webp",
  },
  {
    id: "lapangan-kampus-aula",
    category: "Sarana Kampus",
    title: "Halaman Kampus, Aula Kegiatan & Area Upacara",
    subtitle: "Pusat Ekstrakurikuler, Expo Karya & Campus Hiring",
    description:
      "Area terbuka dan fasilitas serbaguna yang digunakan untuk apel pagi, latihan Paskibra dan olahraga, pameran inovasi tahunan siswa, serta penyelenggaraan seleksi kerja langsung bersama perusahaan mitra.",
    specs: [
      "Lapangan Upacara & Lapangan Olahraga Terpadu",
      "Ruang Aula Presentasi & Campus Hiring BKK",
      "Area Parkir Siswa Tertata & Kantin Sehat",
    ],
    capacity: "500+ Orang",
    image: "/images/fasilitas-kampus.webp",
  },
];

export default function FasilitasPage() {
  const [facilityList, setFacilityList] =
    useState<FacilityDetail[]>(FACILITY_ITEMS);
  const [selectedCategory, setSelectedCategory] =
    useState<FacilityCategory>("Semua");
  const [lightboxItem, setLightboxItem] = useState<FacilityDetail | null>(null);

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        slug: string;
        category: string;
        title: string;
        subtitle: string;
        description: string;
        specs: string[];
        capacity: string;
        imageUrl: string;
      }>
    >("/public/facilities").then((data) => {
      if (active && data && data.length > 0) {
        setFacilityList(
          data.map((d) => ({
            id: d.slug,
            category: d.category,
            title: d.title,
            subtitle: d.subtitle,
            description: d.description,
            specs: Array.isArray(d.specs) ? d.specs : [],
            capacity: d.capacity,
            image: resolveMediaUrl(d.imageUrl),
          })),
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxItem]);

  const filteredItems = useMemo(
    () =>
      selectedCategory === "Semua"
        ? facilityList
        : facilityList.filter((item) => item.category === selectedCategory),
    [facilityList, selectedCategory],
  );

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      <SubpageHeroBanner
        badge="Sarana & Prasarana"
        title="Fasilitas Lengkap Berstandar Industri"
        subtitle="Laboratorium komputer PPLG, bengkel mesin bubut & otomotif, hingga ruang belajar modern untuk mendukung praktik keahlian siswa secara maksimal."
        image="/images/fasilitas-kampus.webp"
        imageAlt="Lingkungan dan fasilitas kampus SMK Marhas Margahayu"
        metaTitle="6+ Area Praktik Utama"
        metaSub="Lab Coding • Workshop Mesin • Kampus"
        ctaLabel="Daftar SPMB 2027"
        ctaHref="https://spmb.smkmarhas.sch.id/"
      />

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Intro & Category Filter Pills */}
        <div className="flex flex-col justify-between gap-5 border-b border-slate-100 pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
              Eksplorasi Fasilitas Sekolah
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Setiap ruang praktik dirancang mendekati standar kerja dunia usaha
              dan dunia industri.
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 touch-pan-x md:flex-wrap md:overflow-visible md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                    isActive
                      ? "bg-[#007cc3] text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#0b2340]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Swipe on Mobile/Tablet (< lg), Full Stacked Alternating Rows on Desktop */}
        <div className="mt-10 flex touch-pan-x snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:grid lg:grid-cols-1 lg:gap-10 lg:overflow-visible lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filteredItems.map((item, idx) => (
            <article
              key={item.id}
              className="grid w-[86vw] max-w-[440px] shrink-0 snap-center grid-cols-1 items-center gap-7 rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_8px_30px_rgba(11,35,64,0.04)] sm:w-[70vw] sm:max-w-[560px] sm:p-7 lg:w-auto lg:max-w-none lg:grid-cols-12 lg:gap-10"
            >
              {/* Photo */}
              <div
                onClick={() => setLightboxItem(item)}
                className={`group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-2xl bg-slate-100 lg:col-span-6 ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-black/50 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  {item.category}
                </span>
                <span className="absolute right-3.5 bottom-3.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#0b2340] opacity-0 shadow transition-opacity group-hover:opacity-100">
                  Perbesar Foto
                </span>
              </div>

              {/* Complete Description & Specs */}
              <div
                className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-1" : ""}`}
              >
                <p className="text-xs font-semibold tracking-wider text-[#007cc3] uppercase">
                  {item.subtitle}
                </p>
                <h3 className="font-display mt-2 text-2xl font-bold leading-snug text-[#0b2340]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                  {item.specs.map((spec) => (
                    <li
                      key={spec}
                      className="flex items-center gap-2.5 text-xs font-medium text-[#0b2340] sm:text-sm"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-[#007cc3]">
                    Kapasitas: {item.capacity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="text-xs font-semibold text-[#0b2340] underline-offset-4 hover:text-[#007cc3] hover:underline"
                  >
                    Lihat Foto Penuh &rarr;
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Photo Lightbox */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-[24px] bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup foto fasilitas"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
            <img
              src={lightboxItem.image}
              alt={lightboxItem.title}
              className="max-h-[70vh] w-full object-cover"
            />
            <div className="p-6">
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-[#007cc3]">
                {lightboxItem.category}
              </span>
              <h3 className="font-display mt-2.5 text-xl font-bold text-[#0b2340]">
                {lightboxItem.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {lightboxItem.description}
              </p>
            </div>
          </div>
        </div>
      )}

      <ReusableEmbedShowcase
        pageKey="fasilitas"
        eyebrow="Tur Workshop & Bengkel"
        title="Video Praktik Bengkel & Fasilitas Kampus"
        subtitle="Lihat langsung pengalaman praktik mesin, pengelasan, dan laboratorium komputer di SMK Marhas."
      />
    </div>
  );
}
