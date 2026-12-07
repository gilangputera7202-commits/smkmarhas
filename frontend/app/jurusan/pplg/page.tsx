import type { Metadata } from "next";
import Link from "next/link";
import Navbar, { ArrowUpRightIcon } from "@/components/Navbar";
import ProgramDynamicSection from "@/components/ProgramDynamicSection";
import { ProgramIndustryMarquee } from "@/components/ProgramIndustryMarquee";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";

export const metadata: Metadata = {
  title: "Program Keahlian PPLG",
  description:
    "Program keahlian Pengembangan Perangkat Lunak dan Gim (PPLG) SMK Marhas Margahayu.",
};

const PPLG_FALLBACK = {
  id: "pplg",
  slug: "pplg",
  code: "PPLG",
  name: "Pengembangan Perangkat Lunak dan Gim",
  shortName: "PPLG / RPL",
  tagline:
    "Cetak talenta digital di bidang web full-stack, aplikasi mobile, cloud, dan pengembangan gim siap industri.",
  description:
    "Program Keahlian Pengembangan Perangkat Lunak dan Gim (PPLG) SMK Marhas Margahayu dirancang bersama praktisi software house dan mitra teknologi nasional. Siswa menguasai rekayasa perangkat lunak modern mulai dari riset UI/UX, arsitektur REST API & database relasional, pemrograman aplikasi web & mobile, hingga pembuatan gim interaktif.",
  headOfProgram: "H. M. Taufik Azhari, S.T., Gr.",
  quotaInfo: "4 Rombel · 144 Kursi SPMB 2027",
  competencies: [
    {
      title: "Full-Stack Web Engineering",
      desc: "Membangun aplikasi web modern menggunakan TypeScript, React/Next.js, NestJS, dan MySQL.",
    },
    {
      title: "Mobile App & UI/UX Design",
      desc: "Merancang antarmuka berpusat pada pengguna di Figma serta implementasi aplikasi mobile.",
    },
    {
      title: "Game Development 2D & 3D",
      desc: "Mengembangkan mekanika gim edukasi dan interaktif menggunakan engine modern.",
    },
    {
      title: "DevOps, Git & Software QA",
      desc: "Kolaborasi kode dengan Git, pengujian fungsional otomatis, serta deployment server Linux.",
    },
  ],
  careerProspects: [
    "Frontend / Full-Stack Web Developer",
    "Mobile Application Developer",
    "UI/UX Product Designer",
    "Software QA & Automation Engineer",
  ],
  toolsAndTech: [
    "TypeScript",
    "Next.js",
    "NestJS",
    "MySQL",
    "Tailwind CSS",
    "Figma",
    "Git & GitHub",
  ],
  projects: [
    {
      id: "p1",
      title: "SIMBENGKEL Cloud - Sistem ERP Servis & Suku Cadang",
      studentAuthor: "Tim LKS PPLG Kelas XII",
      batchYear: "Angkatan 2026",
      description:
        "Aplikasi web terintegrasi untuk antrean servis bengkel dan manajemen stok real-time.",
      imageUrl: "/images/fasilitas-coding.webp",
      demoUrl: null,
      tags: ["Next.js", "NestJS", "MySQL"],
    },
  ],
  achievements: [],
};

export default function PplgPage() {
  return (
    <div>
      <section className="relative h-screen min-h-[660px] w-full overflow-hidden bg-[#111827] text-white select-none">
        {/* Real PPLG Lab Background Photo */}
        <img
          src="/images/fasilitas-coding.webp"
          alt="Laboratorium komputer PPLG SMK Marhas Margahayu"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] bg-black/55"
        />

        {/* Single Pair of Student Cutouts */}
        <img
          src="/images/pplg-student-left.webp"
          alt="Siswa PPLG SMK Marhas Margahayu"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[43vh] w-auto -translate-x-[92%] object-contain object-bottom drop-shadow-lg sm:left-0 sm:h-[56vh] sm:translate-x-0 sm:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] md:h-[64vh] lg:left-2 lg:h-[74vh] xl:left-6 xl:h-[78vh]"
        />
        <img
          src="/images/pplg-student-right.webp"
          alt="Siswi PPLG SMK Marhas Margahayu"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute right-1/2 bottom-0 z-20 h-[43vh] w-auto translate-x-[92%] object-contain object-bottom drop-shadow-lg sm:right-0 sm:h-[56vh] sm:translate-x-0 sm:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] md:h-[64vh] lg:right-2 lg:h-[74vh] xl:right-6 xl:h-[78vh]"
        />

        <Navbar variant="hero" />

        {/* Centered Concise Copy */}
        <div className="relative z-30 mx-auto flex h-full max-w-2xl flex-col items-center justify-start px-6 pt-28 text-center sm:justify-center sm:pt-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-400 uppercase">
            Program Keahlian · SMK Marhas
          </p>

          <h1 className="font-display mt-3 text-3xl font-semibold leading-[1.1] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-[3.2rem]">
            Pengembangan Perangkat Lunak &amp; Gim
          </h1>

          <p className="mt-4 max-w-md text-sm font-medium leading-relaxed text-white/90 sm:text-base">
            Cetak talenta digital di bidang web, aplikasi, dan gim siap industri.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://spmb.smkmarhas.sch.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-semibold text-[#111827] shadow-lg transition hover:bg-white/90 sm:text-sm"
            >
              <span>Daftar Sekarang</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
            <Link
              href="/"
              className="inline-flex items-center rounded-full bg-white/15 px-6 py-3.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/25 sm:text-sm"
            >
              Profil Sekolah
            </Link>
          </div>
        </div>
      </section>

      <ProgramDynamicSection slug="pplg" fallback={PPLG_FALLBACK} />
      <ProgramIndustryMarquee slug="pplg" />
      <ReusableEmbedShowcase
        pageKey="jurusan-pplg"
        eyebrow="Reels Jurusan PPLG"
        title="Aktivitas Kelas Industri, Karya AI & Sertifikasi PPLG"
        subtitle="Dokumentasi kegiatan praktik, sertifikasi Axioo Class Program, kunjungan industri, dan inovasi siswa PPLG."
        maxItems={6}
      />
    </div>
  );
}
