"use client";

import Navbar, { ArrowUpRightIcon } from "@/components/Navbar";
import { useSchoolSettings } from "@/lib/settings-context";

export default function HeroSection() {
  const { settings, trackAnalyticsHit } = useSchoolSettings();
  const spmbUrl = settings.spmb_config.portalUrl || "https://spmb.smkmarhas.sch.id/";

  return (
    <section className="relative h-screen min-h-[660px] w-full overflow-hidden bg-[#0b3d28] select-none">
      {/* Layer 1: Full HD SMK Marhas Building & Sky Background (Expanded after removing side student cutouts) */}
      <img
        src="/images/hero-marhas-bg.webp"
        width={1920}
        height={1080}
        alt="Gedung SMK Marhas Margahayu - SMK Pusat Keunggulan"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 z-0 h-full w-full origin-[49%_56%] scale-[1.06] object-cover object-[49%_center] sm:scale-[1.28] lg:scale-[1.46]"
      />

      {/* Subtle atmospheric top & bottom readability vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            "linear-gradient(180deg, rgba(9,34,24,0.38) 0%, rgba(9,34,24,0.03) 26%, rgba(9,34,24,0) 64%, rgba(7,22,16,0.52) 100%)",
        }}
      />

      {/* Subtle bottom courtyard gradient for crisp bottom CTA contrast */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-[34%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,16,30,0) 0%, rgba(6,14,26,0.35) 55%, rgba(5,12,22,0.62) 100%)",
        }}
      />

      {/* Layer 3: Fixed Sticky Navigation */}
      <Navbar variant="hero" />

      {/* Layer 4: Headline & Primary CTA */}
      <div className="absolute inset-x-0 top-[11%] z-30 flex flex-col items-center px-6 text-center sm:top-auto sm:bottom-10 md:bottom-12">
        <h1 className="font-display text-3xl font-light uppercase tracking-[0.18em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] sm:text-5xl md:text-[3.1rem]">
          SPMB {settings.spmb_config.academicYear.split("/")[0] || "2027"}
        </h1>
        <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed tracking-[0.02em] text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)] sm:mt-4 sm:text-base md:text-[17px]">
          Wujudkan Masa Depan Unggul Bersama{" "}
          {settings.general_info.schoolName}.{" "}
          <span className="block sm:inline">
            Pendaftaran Resmi Telah Dibuka.
          </span>
        </p>

        {/* Mobile Secondary Action Button below subtitle */}
        <a
          href="#profil"
          className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-white/20 px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#f4c430] hover:text-[#0d261c] sm:hidden"
        >
          <span>Profil Sekolah</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="M19 12l-7 7-7-7" />
          </svg>
        </a>

        {/* Desktop & Tablet inline CTA */}
        <div className="mt-6 hidden items-center justify-center gap-2.5 sm:flex">
          <a
            href={spmbUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsHit("spmb_clicks")}
            className="cursor-pointer rounded-full bg-[#f4c430] px-8 py-4 text-[14px] font-bold tracking-[0.01em] text-[#0d261c] shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition-all hover:scale-[1.02] hover:bg-[#fde047] active:scale-[0.99]"
          >
            Daftar SPMB Sekarang
          </a>
          <a
            href={spmbUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsHit("spmb_clicks")}
            aria-label="Buka portal pendaftaran SPMB SMK Marhas"
            className="flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full bg-white/20 text-white shadow-[0_10px_28px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:scale-[1.05] hover:bg-white hover:text-slate-900 active:scale-[0.98]"
          >
            <ArrowUpRightIcon className="h-[18px] w-[18px]" />
          </a>
        </div>
      </div>
    </section>
  );
}
