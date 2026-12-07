"use client";

import { useEffect, useMemo, useState } from "react";
import AdaptiveCoverImage from "@/components/AdaptiveCoverImage";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import SubpageHeroBanner from "@/components/SubpageHeroBanner";
import { publicFetch, resolveMediaUrl } from "@/lib/api";

type GalleryPhoto = {
  title: string;
  category: string;
  caption?: string | null;
  eventDate?: string | null;
  src: string;
};

const GALLERY_FALLBACK: GalleryPhoto[] = [
  {
    title: "Lingkungan Kampus Utama SMK Marhas",
    category: "Kampus",
    caption: "Suasana lingkungan belajar terpadu SMK Marhas Margahayu Bandung.",
    eventDate: "2026",
    src: "/images/hero-marhas-bg.webp",
  },
  {
    title: "Praktik Pemrograman di Lab PPLG",
    category: "PPLG",
    caption:
      "Siswa PPLG mengerjakan proyek pengembangan aplikasi web dan REST API berstandar industri.",
    eventDate: "2026",
    src: "/images/fasilitas-coding.webp",
  },
  {
    title: "Praktik Mesin Bubut Presisi",
    category: "Teknik Mesin",
    caption:
      "Pelatihan pemesinan bubut dan pengukuran toleransi komponen presisi di Workshop Mesin.",
    eventDate: "2026",
    src: "/images/fasilitas-bubut.webp",
  },
  {
    title: "Workshop Perawatan Kendaraan Bermotor",
    category: "Otomotif",
    caption:
      "Praktik perawatan berkala serta diagnostik sistem injeksi elektronik kendaraan.",
    eventDate: "2026",
    src: "/images/tmo-hero-bg.webp",
  },
  {
    title: "Kelas Diskusi Proyek Aplikasi Web",
    category: "PPLG",
    caption:
      "Kolaborasi tim pengembangan dalam sesi review kode dan pengujian antarmuka pengguna.",
    eventDate: "2026",
    src: "/images/fasilitas-coding.webp",
  },
  {
    title: "Halaman & Sarana Kampus Terpadu",
    category: "Kampus",
    caption:
      "Area lapangan serbaguna dan ruang terbuka hijau bagi kegiatan ekstrakurikuler dan upacara.",
    eventDate: "2026",
    src: "/images/fasilitas-kampus.webp",
  },
];

export default function GaleriPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>(GALLERY_FALLBACK);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void publicFetch<
      Array<{
        title: string;
        category: string;
        caption?: string | null;
        eventDate?: string | null;
        imageUrl: string;
      }>
    >("/public/galleries").then((data) => {
      if (active && data && data.length > 0) {
        setPhotos(
          data.map((d) => ({
            title: d.title,
            category: d.category,
            caption: d.caption,
            eventDate: d.eventDate,
            src: d.imageUrl,
          })),
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.category)));
    return ["Semua", ...unique];
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (activeCategory === "Semua") return photos;
    return photos.filter((p) => p.category === activeCategory);
  }, [photos, activeCategory]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length,
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, filteredPhotos.length]);

  const activePhoto =
    lightboxIdx !== null ? filteredPhotos[lightboxIdx] ?? null : null;

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      <SubpageHeroBanner
        badge="Dokumentasi Visual"
        title="Galeri Kegiatan & Lingkungan Sekolah"
        subtitle="Kumpulan momen aktivitas belajar, praktik bengkel, suasana laboratorium, dan kegiatan siswa SMK Marhas Margahayu."
        image="/images/hero-marhas-bg.webp"
        imageAlt="Galeri dokumentasi SMK Marhas Margahayu"
        metaTitle="Dokumentasi Resmi"
        metaSub="Kampus • Bengkel • Laboratorium"
        ctaLabel="Kunjungi Sekolah"
        ctaHref="/kontak"
      />

      <main className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
              Koleksi Foto Sekolah
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Klik foto mana saja untuk memperbesar dan melihat keterangan
              lengkap kegiatan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-[#007cc3] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo, idx) => (
            <figure
              key={`${photo.title}-${idx}`}
              onClick={() => setLightboxIdx(idx)}
              className="group cursor-pointer overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(11,35,64,0.04)] transition hover:-translate-y-0.5 hover:border-[#007cc3]/40 hover:shadow-[0_14px_30px_rgba(11,35,64,0.08)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <AdaptiveCoverImage
                  src={resolveMediaUrl(photo.src)}
                  alt={photo.title}
                  className="h-full w-full"
                  imgClassName="group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 z-20 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  {photo.category}
                </span>
                {photo.eventDate && (
                  <span className="absolute right-3 bottom-3 z-20 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-[#0b2340]">
                    {photo.eventDate}
                  </span>
                )}
              </div>
              <figcaption className="p-4">
                <p className="text-sm font-bold text-[#0b2340] transition group-hover:text-[#007cc3]">
                  {photo.title}
                </p>
                {photo.caption && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {photo.caption}
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </main>

      {/* Interactive Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061528]/90 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[26px] bg-[#0b2340] text-white shadow-2xl"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-[#007cc3] px-3 py-0.5 text-[11px] font-bold">
                  {activePhoto.category}
                </span>
                {activePhoto.eventDate && (
                  <span className="text-xs text-white/75">
                    {activePhoto.eventDate}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-white/70">
                  {lightboxIdx + 1} / {filteredPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup lightbox"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white transition hover:bg-white/25"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div className="relative flex flex-1 items-center justify-center bg-black/40 p-2 sm:p-4">
              <img
                src={resolveMediaUrl(activePhoto.src)}
                alt={activePhoto.title}
                className="max-h-[62vh] w-auto max-w-full rounded-xl object-contain"
              />

              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + filteredPhotos.length) %
                          filteredPhotos.length,
                      )
                    }
                    className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-lg text-white backdrop-blur-xs transition hover:bg-[#007cc3]"
                  >
                    &lsaquo;
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx + 1) % filteredPhotos.length)
                    }
                    className="absolute right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-lg text-white backdrop-blur-xs transition hover:bg-[#007cc3]"
                  >
                    &rsaquo;
                  </button>
                </>
              )}
            </div>

            {/* Caption Footer */}
            <div className="border-t border-white/10 bg-[#0b2340] px-6 py-4">
              <h3 className="font-display text-lg font-bold text-white">
                {activePhoto.title}
              </h3>
              {activePhoto.caption && (
                <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-sm">
                  {activePhoto.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ReusableEmbedShowcase
        pageKey="galeri"
        eyebrow="Arsip Reels & Video @marhasupdate"
        title="Kumpulan Video & Instagram Reels Sekolah"
        subtitle="Dokumentasi visual terpilih dari berbagai acara sekolah, karya siswa, dan kunjungan industri."
        maxItems={6}
      />
    </div>
  );
}
