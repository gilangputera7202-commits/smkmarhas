"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function StageSkeleton({ height = 320 }: { height?: number }) {
  return (
    <div
      style={{ minHeight: `${height}px` }}
      className="flex w-full flex-col items-center justify-center gap-3 py-4"
    >
      <Skeleton className="h-5 w-36 rounded-full" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}

/**
 * Mounts heavy interactive exhibits only when near viewport so scrolling
 * stays 60fps smooth with zero lag.
 */
function LazyViewportSlot({
  children,
  minHeight = 320,
}: {
  children: React.ReactNode;
  minHeight?: number;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node || mounted) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setMounted(true));
      return () => cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mounted]);

  return (
    <div
      ref={hostRef}
      style={{ minHeight: `${minHeight}px`, contentVisibility: "auto" }}
      className="w-full"
    >
      {mounted ? children : <StageSkeleton height={minHeight} />}
    </div>
  );
}

const ThreeDImageRing = dynamic(() => import("./three-d-image-ring"), {
  ssr: false,
  loading: () => <StageSkeleton height={350} />,
});
const ThreeDHoverGallery = dynamic(() => import("./three-d-hover-gallery"), {
  ssr: false,
  loading: () => <StageSkeleton height={360} />,
});
const ThreeDMarquee = dynamic(() => import("./three-d-marquee"), {
  ssr: false,
  loading: () => <StageSkeleton height={400} />,
});
const ThreeDScrollTriggerContainer = dynamic(
  () =>
    import("./three-d-scroll-trigger").then(
      (m) => m.ThreeDScrollTriggerContainer,
    ),
  { ssr: false, loading: () => <StageSkeleton height={260} /> },
);
const ThreeDScrollTriggerRow = dynamic(
  () => import("./three-d-scroll-trigger").then((m) => m.ThreeDScrollTriggerRow),
  { ssr: false },
);
const StylishCarousel = dynamic(() => import("./stylish-carousel"), {
  ssr: false,
  loading: () => <StageSkeleton height={350} />,
});
const AiCodeBlock = dynamic(() => import("./ai-code-block"), {
  ssr: false,
  loading: () => <StageSkeleton height={380} />,
});
const AppDockDemo = dynamic(() => import("./app-dock"), {
  ssr: false,
  loading: () => <StageSkeleton height={400} />,
});
const InvoicePrinterDemo = dynamic(() => import("./invoice-printer"), {
  ssr: false,
  loading: () => <StageSkeleton height={400} />,
});
const CncLensInspector = dynamic(() => import("./precision-lens"), {
  ssr: false,
  loading: () => <StageSkeleton height={380} />,
});

const PPLG_GALLERY_ITEMS = [
  {
    url: "/images/fasilitas-coding.webp",
    title: "SIMBENGKEL Cloud ERP",
    category: "Full-Stack Web",
    description: "Manajemen antrean servis bengkel dan stok suku cadang.",
  },
  {
    url: "/images/fasilitas-coding.webp",
    title: "E-Kantin Pintar QRIS",
    category: "Web & FinTech",
    description: "Pemesanan makanan kantin tanpa antre dengan pembayaran QRIS.",
  },
  {
    url: "/images/kurikulum-pplg.webp",
    title: "Pustaka Digital Barcode",
    category: "Sistem Informasi",
    description: "Katalog peminjaman buku dan jurnal praktikum siswa.",
  },
  {
    url: "/images/bg-pplg.webp",
    title: "Nusantara Quest 2D",
    category: "Game Dev",
    description: "Gim edukasi logika pemrograman buatan klub Game Dev.",
  },
  {
    url: "/images/kurikulum-ukk.webp",
    title: "Portal Bursa Kerja Alumni",
    category: "Web Portal",
    description: "Pelacakan lamaran kerja dan jadwal seleksi perusahaan mitra.",
  },
  {
    url: "/images/kurikulum-pkl.webp",
    title: "Absensi Geolocation QR",
    category: "Mobile App",
    description: "Validasi kehadiran PKL berbasis koordinat dan QR dinamis.",
  },
  {
    url: "/images/fasilitas-kampus.webp",
    title: "Marhas Expo Showcase",
    category: "UI/UX Design",
    description: "Portal pameran inovasi karya teknologi siswa tahunan.",
  },
];

const PPLG_RING_IMAGES = [
  "/images/fasilitas-coding.webp",
  "/images/fasilitas-coding.webp",
  "/images/kurikulum-pplg.webp",
  "/images/kurikulum-ukk.webp",
  "/images/kurikulum-pkl.webp",
  "/images/bg-pplg.webp",
];

const PPLG_MARQUEE_IMAGES = [
  { src: "/images/fasilitas-coding.webp", alt: "Dashboard ERP Bengkel" },
  { src: "/images/fasilitas-coding.webp", alt: "Aplikasi Mobile Siswa" },
  { src: "/images/kurikulum-pplg.webp", alt: "Desain Antarmuka UI/UX" },
  { src: "/images/kurikulum-ukk.webp", alt: "Sistem Ujian & UKK" },
  { src: "/images/kurikulum-pkl.webp", alt: "Proyek Industri PKL" },
  { src: "/images/kurikulum-bkk.webp", alt: "Portal Karier BKK" },
  { src: "/images/bg-pplg.webp", alt: "Pengembangan Gim 2D" },
  { src: "/images/fasilitas-kampus.webp", alt: "Portal Informasi Sekolah" },
];

const PPLG_CAROUSEL_ITEMS = [
  {
    src: "/images/fasilitas-coding.webp",
    title: "SIMBENGKEL Cloud ERP",
    subtitle: "Tim XII PPLG",
  },
  {
    src: "/images/fasilitas-coding.webp",
    title: "E-Kantin Pintar QRIS",
    subtitle: "Tim XI PPLG",
  },
  {
    src: "/images/kurikulum-pplg.webp",
    title: "Sistem Absensi QR",
    subtitle: "Proyek PKL",
  },
  {
    src: "/images/bg-pplg.webp",
    title: "Nusantara Quest 2D",
    subtitle: "Klub Game Dev",
  },
  {
    src: "/images/kurikulum-ukk.webp",
    title: "Aplikasi Kasir UKK",
    subtitle: "Uji Kompetensi BNSP",
  },
];

const PPLG_TESTI_CARDS = [
  {
    name: "Rafi Ramadhan",
    role: "XII PPLG 1 · Tim LKS",
    avatar: "/images/pplg-student-left.webp",
    text: "Membangun aplikasi servis bengkel penuh fitur CRUD dan laporan transaksi menggunakan Next.js dan NestJS.",
  },
  {
    name: "Nadia Putri",
    role: "XII PPLG 2 · UI/UX",
    avatar: "/images/pplg-student-right.webp",
    text: "Merancang antarmuka E-Kantin QRIS dan melakukan uji coba langsung bersama siswa di jam istirahat.",
  },
  {
    name: "Dimas Pratama",
    role: "XI PPLG 1 · Backend",
    avatar: "/images/kurikulum-pplg.webp",
    text: "Integrasi REST API MySQL dan validasi autentikasi aman untuk sistem presensi QR sekolah.",
  },
  {
    name: "Salsabila Nur",
    role: "XI PPLG 3 · Game Dev",
    avatar: "/images/bg-pplg.webp",
    text: "Mengembangkan aset visual dan logika level gim edukasi Nusantara Quest 2D bersama tim kreatif.",
  },
];

const TMO_HARDWARE_GALLERY = [
  {
    url: "/images/tmo/mesin-cnc.webp",
    title: "Mesin CNC Milling 5-Axis",
    category: "CNC Machining",
    description: "Pemakanan blok aluminium presisi dengan spindel kecepatan tinggi.",
  },
  {
    url: "/images/tmo/baut-presisi.webp",
    title: "Baut, Mur & Ulir Metrik",
    category: "Komponen Presisi",
    description: "Pembubutan ulir luar dan mur heksagonal baja tahan karat.",
  },
  {
    url: "/images/fasilitas-bubut.webp",
    title: "Mesin Bubut Konvensional",
    category: "Pemesinan Dasar",
    description: "Pembentukan poros bertingkat dengan ketelitian mikrometer.",
  },
  {
    url: "/images/tmo/mesin-cnc.webp",
    title: "Pahat Karbida & Pendingin",
    category: "Tooling CNC",
    description: "Penyayatan permukaan rata dengan toleransi industri.",
  },
  {
    url: "/images/tmo/baut-presisi.webp",
    title: "Rakitan Baut & Fastener",
    category: "Standar Manufaktur",
    description: "Pengujian kesesuaian pitch ulir menggunakan mal ulir presisi.",
  },
  {
    url: "/images/kurikulum-tmpo.webp",
    title: "Kalibrasi Workshop TMO",
    category: "Metrologi",
    description: "Pemeriksaan kualitas komponen logam standar BNSP.",
  },
  {
    url: "/images/bg-mesin.webp",
    title: "Unit Konstruksi & Fabrikasi",
    category: "Manufaktur Logam",
    description: "Pengerjaan rangka kerja dan alat bantu cekam bengkel.",
  },
];

function ShowcaseIdentity({ name }: { name: string }) {
  return (
    <div className="mb-5">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[#007cc3] uppercase dark:text-sky-400">
        Karya Anak PPLG
      </p>
      <h4 className="font-display mt-0.5 text-lg font-extrabold tracking-tight text-[#0b2340] sm:text-xl dark:text-white">
        {name}
      </h4>
    </div>
  );
}

const DOT_GRID_STYLE: React.CSSProperties = {
  backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
  backgroundSize: "18px 18px",
};

/**
 * Simple Minimal Showcase Catalog:
 * - `teknik-mesin`: Clean white dot-grid showcase featuring ONLY machine & bolt hardware zoom + slice gallery.
 * - `pplg`: Clean 1-section pure dot-grid catalog ("cukup ini karya anak pplg kemudian ini namanya apa" + spacing + CTA button below).
 */
export default function StudentWorksSandbox({
  slug,
}: {
  slug: "pplg" | "teknik-mesin";
}) {
  const [isDark, setIsDark] = useState(false);

  /* ------------------------------------------------------------------
   * MODE 1: TEKNIK MESIN (TMO) - MESIN & BAUT PRESISI + OPTICAL ZOOM
   * ------------------------------------------------------------------ */
  if (slug === "teknik-mesin") {
    return (
      <section
        style={DOT_GRID_STYLE}
        className="mt-20 rounded-3xl border-t border-slate-100 bg-white px-4 py-14 sm:px-8"
      >
        <div className="mb-8 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#007cc3] uppercase">
            Karya &amp; Mesin Anak Teknik Mesin
          </p>
          <h3 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0b2340] sm:text-3xl">
            Inspeksi Mesin CNC &amp; Komponen Baut Presisi
          </h3>
        </div>

        <div className="space-y-20 sm:space-y-24">
          <LazyViewportSlot minHeight={380}>
            <CncLensInspector />
          </LazyViewportSlot>

          <div>
            <p className="mb-4 text-center text-xs font-bold tracking-[0.18em] text-[#007cc3] uppercase">
              Galeri Komponen Mesin &amp; Baut
            </p>
            <LazyViewportSlot minHeight={380}>
              <ThreeDHoverGallery
                items={TMO_HARDWARE_GALLERY}
                itemHeight={370}
                gap={8}
              />
            </LazyViewportSlot>
          </div>
        </div>

        <div className="mt-16 flex justify-center">
          <Link
            href="/bursa-kerja"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b2340] px-7 py-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#007cc3] sm:text-sm"
          >
            <span>Lihat Peluang Kerja Teknik Mesin</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    );
  }

  /* ------------------------------------------------------------------
   * MODE 2: PPLG - CLEAN 1-SECTION DOT-GRID CATALOG ("SIMPLE AJA")
   * ------------------------------------------------------------------ */
  return (
    <section
      style={isDark ? undefined : DOT_GRID_STYLE}
      className={cn(
        "mt-20 rounded-3xl px-4 py-14 transition-colors duration-200 sm:px-8",
        isDark ? "dark bg-slate-950 text-slate-100" : "border-t border-slate-100 bg-white text-[#0b2340]",
      )}
    >
      {/* Simple Top Title + Theme Toggle */}
      <div className="mb-14 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#007cc3] uppercase dark:text-sky-400">
            Karya Anak PPLG
          </p>
          <h3 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#0b2340] sm:text-3xl dark:text-white">
            Katalog Karya Siswa PPLG
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          aria-label="Ubah tema terang gelap"
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
            isDark
              ? "border-slate-700 bg-slate-900 text-amber-300"
              : "border-slate-200 bg-white text-[#0b2340] hover:border-[#007cc3]",
          )}
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5 text-[#007cc3]" />}
          <span>{isDark ? "Terang" : "Gelap"}</span>
        </button>
      </div>

      {/* Spaced Showcase Sequence (Minimal identity label + component on open dot-grid canvas) */}
      <div className="space-y-24 sm:space-y-28">
        <div>
          <ShowcaseIdentity name="Galeri 3D Perspektif" />
          <LazyViewportSlot minHeight={390}>
            <ThreeDHoverGallery items={PPLG_GALLERY_ITEMS} itemHeight={380} gap={8} />
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="Grid Isometrik Karya 3D" />
          <LazyViewportSlot minHeight={420}>
            <ThreeDMarquee images={PPLG_MARQUEE_IMAGES} className="h-[430px]" />
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="Pita Proyek Siswa Reaktif Scroll" />
          <LazyViewportSlot minHeight={270}>
            <ThreeDScrollTriggerContainer className="space-y-4 py-2">
              <ThreeDScrollTriggerRow baseVelocity={3.0} direction={1}>
                {PPLG_TESTI_CARDS.map((card) => (
                  <div
                    key={`r1-${card.name}`}
                    className="mx-2.5 w-72 rounded-2xl border border-slate-200/80 bg-slate-50/95 p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={card.avatar}
                        alt={card.name}
                        decoding="async"
                        loading="lazy"
                        className="h-9 w-9 shrink-0 rounded-full object-cover object-top"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#0b2340] dark:text-white">
                          {card.name}
                        </p>
                        <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {card.role}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {card.text}
                    </p>
                  </div>
                ))}
              </ThreeDScrollTriggerRow>

              <ThreeDScrollTriggerRow baseVelocity={3.5} direction={-1}>
                {PPLG_TESTI_CARDS.slice().reverse().map((card) => (
                  <div
                    key={`r2-${card.name}`}
                    className="mx-2.5 w-72 rounded-2xl border border-slate-200/80 bg-slate-50/95 p-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={card.avatar}
                        alt={card.name}
                        decoding="async"
                        loading="lazy"
                        className="h-9 w-9 shrink-0 rounded-full object-cover object-top"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#0b2340] dark:text-white">
                          {card.name}
                        </p>
                        <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {card.role}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {card.text}
                    </p>
                  </div>
                ))}
              </ThreeDScrollTriggerRow>
            </ThreeDScrollTriggerContainer>
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="Orbit Aplikasi 3D 360 Derajat" />
          <LazyViewportSlot minHeight={360}>
            <div className="relative h-[360px] w-full overflow-hidden">
              <ThreeDImageRing images={PPLG_RING_IMAGES} width={220} imageDistance={350} />
            </div>
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="Carousel Sorotan Proyek" />
          <LazyViewportSlot minHeight={350}>
            <StylishCarousel
              items={PPLG_CAROUSEL_ITEMS}
              slideSize="clamp(170px, 24vw, 235px)"
            />
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="App Dock Peluncur Aplikasi" />
          <LazyViewportSlot minHeight={400}>
            <AppDockDemo />
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="Studio Kode TypeScript & NestJS" />
          <LazyViewportSlot minHeight={400}>
            <AiCodeBlock isDark={isDark} />
          </LazyViewportSlot>
        </div>

        <div>
          <ShowcaseIdentity name="Printer Faktur POS & Struk TEFA" />
          <LazyViewportSlot minHeight={400}>
            <InvoicePrinterDemo slug="pplg" isDark={isDark} />
          </LazyViewportSlot>
        </div>
      </div>

      {/* Bottom Action Button */}
      <div className="mt-20 flex flex-wrap items-center justify-center gap-4">
        <a
          href="https://spmb.smkmarhas.sch.id/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#0b2340] px-8 py-3.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#007cc3] sm:text-sm"
        >
          <span>Daftar &amp; Gabung PPLG</span>
          <span aria-hidden="true">&rarr;</span>
        </a>
        <Link
          href="/kontak"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-xs font-bold text-[#0b2340] transition hover:border-[#007cc3] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <span>Lihat Karya Lainnya</span>
        </Link>
      </div>
    </section>
  );
}
