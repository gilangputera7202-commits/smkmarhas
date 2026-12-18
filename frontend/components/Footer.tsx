"use client";

import Link from "next/link";
import { useSchoolSettings } from "@/lib/settings-context";

const PROGRAM_ITEMS = [
  { label: "Pengembangan Perangkat Lunak & Gim", href: "/jurusan/pplg" },
  { label: "Teknik Mesin Plus Otomotif", href: "/jurusan/teknik-mesin" },
  { label: "Visi & Misi", href: "/visi-misi" },
  { label: "Guru dan Staff", href: "/guru-staf" },
  { label: "Pengumuman Resmi", href: "/pengumuman" },
  { label: "Prestasi", href: "/prestasi" },
  { label: "Ekstrakurikuler", href: "/ekstrakurikuler" },
  { label: "Fasilitas", href: "/fasilitas" },
  { label: "Galeri", href: "/galeri" },
];

export default function Footer() {
  const { settings, trackAnalyticsHit } = useSchoolSettings();
  const contact = settings.contact_info;
  const spmb = settings.spmb_config;
  const telHref = `tel:${contact.whatsapp.replace(/[^+\d]/g, "")}`;
  const spmbYear = spmb.academicYear.split("/")[0] || "2027";

  const navItems = [
    { label: "Beranda", href: "/" },
    { label: "Program Keahlian", href: "/jurusan/pplg" },
    { label: "Berita", href: "/berita" },
    { label: "Bursa Kerja", href: "/bursa-kerja" },
    { label: `SPMB ${spmbYear}`, href: spmb.portalUrl },
    { label: "Kontak", href: "/kontak" },
  ];

  return (
    <footer
      id="kontak"
      className="relative overflow-hidden pt-14 pb-24 text-white sm:pt-16 sm:pb-10"
      style={{
        background:
          "linear-gradient(180deg, #0b5838 0%, #0f6e47 52%, #158355 100%)",
      }}
    >
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 lg:px-14">
        {/* Top Row: Official SMK Marhas Margahayu SMK Pusat Keunggulan Jawa Barat Logo + SPMB CTA */}
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <Link
            href="/"
            prefetch={false}
            aria-label="SMK Marhas Margahayu - SMK Pusat Keunggulan Jawa Barat"
            className="inline-block transition-opacity hover:opacity-95"
          >
            <picture className="block">
              <source
                srcSet="/images/home/brand-marhas-footer-320.webp 320w, /images/home/brand-marhas-footer-480.webp 480w, /images/home/brand-marhas-footer-640.webp 640w, /images/brand-marhas-footer.webp 1239w"
                sizes="(min-width:1024px) 432px, (min-width:640px) 374px, 280px"
                type="image/webp"
              />
              <img
                src="/images/brand-marhas-footer.png"
                loading="lazy"
                alt="Logo SMK Marhas Margahayu - SMK Pusat Keunggulan Jawa Barat"
                width={1239}
                height={212}
                decoding="async"
                className="h-12 w-auto max-w-full object-contain sm:h-16 lg:h-[74px]"
              />
            </picture>
          </Link>
          <a
            href={spmb.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsHit("spmb_clicks")}
            className="inline-flex shrink-0 items-center justify-center rounded-md bg-[#f4c430] px-6 py-3 text-xs font-bold text-[#0d261c] shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:bg-[#fde047] sm:text-sm"
          >
            Daftar SPMB {spmbYear}
          </a>
        </div>

        {/* Subtle Divider */}
        <div className="my-10 h-px w-full bg-white/20 sm:my-12" />

        {/* Middle Link Columns */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-12">
          {/* Navigasi */}
          <div className="col-span-1 md:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              Navigasi
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/95">
              {navItems.map((item) => (
                <li key={item.label}>
                  {item.href.startsWith("http") ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackAnalyticsHit("spmb_clicks")}
                      className="transition-opacity hover:opacity-75"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="transition-opacity hover:opacity-75"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Program Keahlian & Tentang */}
          <div className="col-span-1 md:col-span-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              Program &amp; Profil
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/95">
              {PROGRAM_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="transition-opacity hover:opacity-75"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Alamat Sekolah */}
          <div className="col-span-2 md:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              Alamat
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/95">
              {contact.address}
            </p>
          </div>

          {/* Ikuti Kami (Socials) */}
          <div className="col-span-1 md:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              Ikuti Kami
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp SMK Marhas"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white/95 text-[#0f6e47] transition hover:scale-105 hover:bg-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.02c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.78-2.23 1.06-2.54c.28-.3.61-.38.81-.38h.59c.19 0 .44-.07.69.53.26.62.88 2.15.96 2.31.08.15.13.34.02.54-.1.2-.15.33-.3.51-.15.18-.32.4-.46.53-.15.15-.31.32-.13.63.18.3.79 1.3 1.69 2.11 1.16 1.04 2.14 1.36 2.45 1.51.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.2-.3.41-.25.69-.15.28.1 1.8.85 2.11 1 .31.15.51.23.59.35.07.13.07.74-.17 1.42Z" />
                </svg>
              </a>

              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram SMK Marhas"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white/95 text-[#0f6e47] transition hover:scale-105 hover:bg-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <rect width="18" height="18" x="3" y="3" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="0.8"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>

              <a
                href={contact.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok SMK Marhas"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white/95 text-[#0f6e47] transition hover:scale-105 hover:bg-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.7a8.18 8.18 0 0 0 4.76 1.52V6.77a4.85 4.85 0 0 1-1-.08Z" />
                </svg>
              </a>

              <a
                href={contact.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube SMK Marhas Margahayu"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white/95 text-[#0f6e47] transition hover:scale-105 hover:bg-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                </svg>
              </a>

              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook SMK Marhas"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-white/95 text-[#0f6e47] transition hover:scale-105 hover:bg-white"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Hubungi */}
          <div className="col-span-1 md:col-span-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              Hubungi
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/95">
              <li>
                <a
                  href={telHref}
                  className="transition-opacity hover:opacity-75"
                >
                  {contact.whatsapp}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="break-words text-[13px] transition-opacity hover:opacity-75 md:break-normal md:text-sm"
                >
                  {contact.email.includes("@") ? (
                    <>
                      {contact.email.slice(0, contact.email.indexOf("@"))}
                      <wbr />
                      {contact.email.slice(contact.email.indexOf("@"))}
                    </>
                  ) : (
                    contact.email
                  )}
                </a>
              </li>
              <li>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-opacity hover:opacity-75"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 border-t border-white/15 pt-7 text-center sm:mt-14 sm:pt-8">
          <p className="text-xs text-white/82">
            &copy; 2026 {settings.general_info.schoolName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
