import type { Metadata } from "next";
import Link from "next/link";
import Navbar, { ArrowUpRightIcon } from "@/components/Navbar";
import ProgramDynamicSection from "@/components/ProgramDynamicSection";
import { ProgramIndustryMarquee } from "@/components/ProgramIndustryMarquee";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";

export const metadata: Metadata = {
  title: "Teknik Mesin Plus Otomotif",
  description:
    "Program keahlian Teknik Mesin Plus Otomotif SMK Marhas Margahayu berstandar industri.",
};

const TMO_FALLBACK = {
  id: "tmo",
  slug: "teknik-mesin",
  code: "TMO",
  name: "Teknik Mesin Plus Otomotif",
  shortName: "Teknik Mesin & Otomotif",
  tagline:
    "Kuasai pemesinan bubut/CNC presisi, CAD/CAM manufaktur, dan teknologi diagnostik otomotif berstandar industri.",
  description:
    "Program Keahlian Teknik Mesin Plus Otomotif memadukan keunggulan manufaktur pemesinan presisi dengan perawatan kendaraan bermotor modern melalui workshop berstandar K3 industri.",
  headOfProgram: "Aldi Muhamad Noor, S.T., Gr.",
  quotaInfo: "5 Rombel · 180 Kursi SPMB 2027",
  competencies: [
    {
      title: "Pemesinan Bubut & Frais Presisi",
      desc: "Pengoperasian mesin perkakas konvensional untuk pembuatan komponen logam bertoleransi ketat.",
    },
    {
      title: "Pemrograman CNC & Gambar CAD/CAM",
      desc: "Desain komponen mekanik 2D/3D serta simulasi dan eksekusi G-Code mesin CNC.",
    },
    {
      title: "Teknologi Diagnostik Injeksi Otomotif",
      desc: "Perawatan berkala kendaraan dan analisis sistem bahan bakar injeksi elektronik.",
    },
    {
      title: "Metrologi Industri, Las & Budaya 5R/K3",
      desc: "Kalibrasi alat ukur presisi, pengelasan MIG, dan disiplin keselamatan kerja pabrik.",
    },
  ],
  careerProspects: [
    "Operator & Programmer Mesin CNC",
    "Teknisi Manufaktur & Bubut Presisi",
    "Quality Control (QC) & Metrologi Inspector",
    "Mekanik & Teknisi Diagnostik Otomotif Resmi",
  ],
  toolsAndTech: [
    "CNC Milling & Lathe",
    "AutoCAD / SolidWorks",
    "Mesin Bubut & Frais",
    "Mikrometer Presisi",
    "EFI Diagnostic Scanner",
  ],
  projects: [
    {
      id: "t1",
      title: "Komponen Poros Transmisi & Bushing Toleransi 0.02mm",
      studentAuthor: "Tim Uji Kompetensi XII TMO",
      batchYear: "Angkatan 2026",
      description:
        "Produk manufaktur hasil pembubutan presisi tinggi sesuai standar gambar kerja BNSP.",
      imageUrl: "/images/fasilitas-bubut.webp",
      demoUrl: null,
      tags: ["Bubut Presisi", "Metrologi", "BNSP"],
    },
  ],
  achievements: [],
};

export default function TeknikMesinPage() {
  return (
    <div>
      <section className="relative h-screen min-h-[660px] w-full overflow-hidden bg-[#111827] text-white select-none">
        {/* Real Workshop Background Photo */}
        <img
          src="/images/tmo-hero-bg.webp"
          alt="Bengkel praktik Teknik Mesin SMK Marhas Margahayu"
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
          src="/images/tmo-student-left.webp"
          alt="Siswa Teknik Mesin SMK Marhas Margahayu"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[43vh] w-auto -translate-x-[96%] object-contain object-bottom drop-shadow-lg sm:left-0 sm:h-[56vh] sm:translate-x-0 sm:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] md:h-[64vh] lg:left-2 lg:h-[74vh] xl:left-6 xl:h-[78vh]"
        />
        <img
          src="/images/tmo-student-right.webp"
          alt="Siswi Teknik Mesin SMK Marhas Margahayu"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute right-1/2 bottom-0 z-20 h-[43vh] w-auto translate-x-[96%] object-contain object-bottom drop-shadow-lg sm:right-0 sm:h-[56vh] sm:translate-x-0 sm:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] md:h-[64vh] lg:right-2 lg:h-[74vh] xl:right-6 xl:h-[78vh]"
        />

        <Navbar variant="hero" />

        {/* Centered Concise Copy */}
        <div className="relative z-30 mx-auto flex h-full max-w-2xl flex-col items-center justify-start px-6 pt-28 text-center sm:justify-center sm:pt-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
            Program Keahlian · SMK Marhas
          </p>

          <h1 className="font-display mt-3 text-3xl font-semibold leading-[1.1] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-[3.3rem]">
            Teknik Mesin Plus Otomotif
          </h1>

          <p className="mt-4 max-w-md text-sm font-medium leading-relaxed text-white/90 sm:text-base">
            Kuasai pemesinan presisi dan teknologi otomotif berstandar industri.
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

      <ProgramDynamicSection slug="teknik-mesin" fallback={TMO_FALLBACK} />
      <ProgramIndustryMarquee slug="teknik-mesin" />
      <ReusableEmbedShowcase
        pageKey="jurusan-teknik-mesin"
        eyebrow="Reels Teknik Mesin Plus Otomotif"
        title="Praktik Bengkel, Pengelasan & Kunjungan Industri TMO"
        subtitle="Saksikan langsung praktik pemesinan, uji coba pengelasan, pengenalan produk bengkel, dan kunjungan industri."
        maxItems={6}
      />
    </div>
  );
}
