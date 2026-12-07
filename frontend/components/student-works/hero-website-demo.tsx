"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Layers,
  MonitorSmartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STUDENT_WEBSITES = [
  {
    id: "simbengkel",
    domain: "simbengkel-tefa.smkmarhas.sch.id",
    badge: "Karya Tim LKS & TEFA XII PPLG",
    headline: "Kelola Servis Bengkel, Suku Cadang & Kasir dalam Satu Layar.",
    subheadline:
      "Platform web ERP hasil rancangan siswa PPLG untuk digitalisasi antrean bengkel otomotif, laporan stok gudang, hingga cetak faktur instan.",
    primaryCta: "Coba Dashboard Live",
    secondaryCta: "Dokumentasi API",
    image: "/images/fasilitas-coding.webp",
    metrics: [
      { label: "Waktu Antre", value: "-42%" },
      { label: "Akurasi Stok", value: "99.4%" },
      { label: "Respons API", value: "18 ms" },
    ],
    features: [
      "Tracking status pengerjaan kendaraan pelanggan real-time",
      "Notifikasi otomatis estimasi biaya & pengingat servis berkala",
      "Rekap pembukuan harian terintegrasi cetak faktur A4 & Thermal",
    ],
  },
  {
    id: "ekantin",
    domain: "ekantin.smkmarhas.sch.id",
    badge: "Proyek Kelas Industri XI PPLG",
    headline: "Pesan Makanan Istirahat Tanpa Antre Panjang di Kantin.",
    subheadline:
      "Desain landing page & web app responsif untuk pemesanan menu kantin sekolah sebelum jam istirahat berbunyi.",
    primaryCta: "Buka Menu Digital",
    secondaryCta: "Panel Mitra Kantin",
    image: "/images/fasilitas-coding.webp",
    metrics: [
      { label: "Mitra Stan", value: "14 Stan" },
      { label: "Transaksi Cepat", value: "< 5 dtk" },
      { label: "UI Responsif", value: "100%" },
    ],
    features: [
      "Katalog menu harian dengan status ketersediaan porsi langsung",
      "Pembayaran nontunai QRIS dan riwayat jajan harian siswa",
      "Dashboard penjual untuk antrean pesanan siap ambil",
    ],
  },
  {
    id: "osis",
    domain: "kreasi-siswa.smkmarhas.sch.id",
    badge: "Portofolio Desain UI/UX Kelas X & XI",
    headline: "Ruang Kolaborasi Ekstrakurikuler, Event & Karya Digital Siswa.",
    subheadline:
      "Website portal kegiatan siswa modern dengan pendaftaran ekstrakurikuler online, jadwal latihan, dan galeri pameran karya.",
    primaryCta: "Jelajahi Event Siswa",
    secondaryCta: "Galeri Pameran",
    image: "/images/kurikulum-pplg.webp",
    metrics: [
      { label: "Ekskul Aktif", value: "12 Klub" },
      { label: "Karya Terbit", value: "120+" },
      { label: "Skor Lighthouse", value: "98/100" },
    ],
    features: [
      "Sistem registrasi anggota baru ekstrakurikuler satu klik",
      "Kalender agenda perlombaan dan pengumuman kontingen",
      "Etalase publikasi proyek web, desain UI, dan gim 2D/3D",
    ],
  },
];

export function HeroWebsiteDemo({ className }: { className?: string }) {
  const [siteIdx, setSiteIdx] = useState(0);
  const site = STUDENT_WEBSITES[siteIdx];

  return (
    <div className={cn("w-full space-y-5", className)}>
      {/* Minimal Project Switcher (No fake browser URL bar) */}
      <div className="flex flex-wrap gap-2">
        {STUDENT_WEBSITES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSiteIdx(idx)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition",
              siteIdx === idx
                ? "bg-[#0b2340] text-white dark:bg-[#007cc3]"
                : "border border-slate-200 bg-white text-slate-600 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
            )}
          >
            <MonitorSmartphone className="h-3.5 w-3.5" />
            <span>{item.domain.split(".")[0].toUpperCase()}</span>
          </button>
        ))}
      </div>

      {/* Open Split Showcase (Zero Nested Rectangles) */}
      <div className="pt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={site.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-[0.14em] text-[#007cc3] uppercase dark:text-sky-400">
                {site.badge}
              </p>

              <h4 className="font-display mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {site.headline}
              </h4>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                {site.subheadline}
              </p>

              <ul className="mt-4 space-y-2">
                {site.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007cc3]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b2340] px-5 py-2.5 text-xs font-bold text-white shadow-md dark:bg-[#007cc3]">
                  <span>{site.primaryCta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <Layers className="h-3.5 w-3.5 text-[#007cc3]" />
                  <span>{site.secondaryCta}</span>
                </span>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                <img
                  src={site.image}
                  alt={site.headline}
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-center dark:border-slate-800 dark:bg-slate-900">
                {site.metrics.map((m) => (
                  <div key={m.label}>
                    <p className="font-display text-sm font-extrabold text-[#0b2340] dark:text-sky-300">
                      {m.value}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default HeroWebsiteDemo;
