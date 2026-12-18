"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import PublicSearchModal, {
  PortalSearchResults,
  usePortalSearch,
} from "@/components/PublicSearchModal";
import { useSchoolSettings } from "@/lib/settings-context";

type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

const NAV_LINKS: NavItem[] = [
  { label: "Profil", href: "/" },
  {
    label: "Jurusan",
    href: "/jurusan/pplg",
    children: [
      {
        label: "Pengembangan Perangkat Lunak dan Gim",
        href: "/jurusan/pplg",
      },
      {
        label: "Teknik Mesin Plus Otomotif",
        href: "/jurusan/teknik-mesin",
      },
    ],
  },
  {
    label: "Tentang Kami",
    href: "/visi-misi",
    children: [
      { label: "Visi & Misi", href: "/visi-misi" },
      { label: "Guru dan Staff", href: "/guru-staf" },
      { label: "Ekstrakurikuler", href: "/ekstrakurikuler" },
      { label: "Fasilitas", href: "/fasilitas" },
      { label: "Galeri", href: "/galeri" },
    ],
  },
  {
    label: "Berita",
    href: "/berita",
    children: [
      { label: "Berita & Artikel", href: "/berita" },
      { label: "Pengumuman Resmi", href: "/pengumuman" },
      { label: "Prestasi", href: "/prestasi" },
    ],
  },
  { label: "Bursa Kerja", href: "/bursa-kerja" },
  { label: "Kontak", href: "/kontak" },
];

export function ArrowUpRightIcon({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17L17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export default function Navbar({
  variant = "hero",
}: {
  variant?: "hero" | "light";
}) {
  const pathname = usePathname();
  const { settings, trackAnalyticsHit } = useSchoolSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileQuery, setMobileQuery] = useState("");
  const [openMobileSub, setOpenMobileSub] = useState<string | null>(null);
  const [openDesktopSub, setOpenDesktopSub] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [overFooter, setOverFooter] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const hoverOpenedAtRef = useRef<Record<string, number>>({});
  const menuStateRef = useRef({ mobile: false, desktop: false });
  const spmbUrl =
    settings.spmb_config.portalUrl || "https://spmb.smkmarhas.sch.id/";
  const { loading: mobileSearchLoading, results: mobileSearchResults } =
    usePortalSearch(mobileMenuOpen, mobileQuery);

  useEffect(() => {
    menuStateRef.current = {
      mobile: mobileMenuOpen,
      desktop: openDesktopSub !== null,
    };
  }, [mobileMenuOpen, openDesktopSub]);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    setOpenMobileSub(null);
  }, []);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (!menuStateRef.current.mobile && !menuStateRef.current.desktop) return;
      const target = e.target as Node;
      if (menuStateRef.current.desktop && navRef.current && !navRef.current.contains(target)) {
        setOpenDesktopSub(null);
      }
      if (menuStateRef.current.mobile && headerRef.current && !headerRef.current.contains(target)) {
        closeMobileMenu();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDesktopSub(null);
        closeMobileMenu();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (window.matchMedia("(min-width: 1024px)").matches) {
          e.preventDefault();
          setSearchOpen((prev) => !prev);
        }
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [closeMobileMenu]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMqChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeMobileMenu();
    };
    mq.addEventListener("change", onMqChange);
    return () => mq.removeEventListener("change", onMqChange);
  }, [closeMobileMenu]);

  useEffect(() => {
    const footer = document.querySelector("footer");
    const heroSection = document.querySelector("section");
    const isFullScreenHero =
      heroSection?.classList.contains("h-screen") ?? false;

    let rafId = 0;
    let measureRafId = 0;
    let pastHeroY = Math.max(window.innerHeight - 90, 560);
    let overFooterY = Number.POSITIVE_INFINITY;

    const measureOffsets = () => {
      measureRafId = 0;
      const scrollTop = window.scrollY;
      if (heroSection) {
        const heroBottomDoc =
          heroSection.getBoundingClientRect().bottom + scrollTop;
        pastHeroY = Math.max(
          heroBottomDoc - (isFullScreenHero ? 68 : 165),
          80,
        );
      } else {
        pastHeroY = Math.max(window.innerHeight - 90, 560);
      }

      if (footer) {
        const footerTopDoc = footer.getBoundingClientRect().top + scrollTop;
        overFooterY = footerTopDoc - 72;
      } else {
        overFooterY = Number.POSITIVE_INFINITY;
      }
    };

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const nextScrolled = y > 24;
      const nextPastHero = y >= pastHeroY;
      const nextOverFooter = y >= overFooterY;

      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      setPastHero((prev) => (prev === nextPastHero ? prev : nextPastHero));
      setOverFooter((prev) => (prev === nextOverFooter ? prev : nextOverFooter));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const scheduleMeasure = () => {
      if (!measureRafId) {
        measureRafId = window.requestAnimationFrame(() => {
          measureOffsets();
          update();
        });
      }
    };

    measureOffsets();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (measureRafId) window.cancelAnimationFrame(measureRafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleMeasure);
      observer.disconnect();
    };
  }, [pathname]);

  const handleHomeTopClick = (e: React.MouseEvent, targetHref: string) => {
    closeMobileMenu();
    if (targetHref === "/" && pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isLightTop = variant === "light";
  const useDarkText = (isLightTop || pastHero) && !overFooter;
  const hasMobileQuery = mobileQuery.trim().length >= 2;

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 px-4 pt-3.5 sm:px-10 sm:pt-5 md:px-14 md:pt-6"
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 sm:gap-4">
          {/* Pure Standalone Brand Logo: Crest-only on ultra-compact screens (<420px), aligned stacked typography on >=420px */}
          <Link
            href="/"
            prefetch={false}
            onClick={(e) => handleHomeTopClick(e, "/")}
            title="Beranda"
            className="inline-flex shrink-0 items-center gap-2.5 transition-opacity duration-300 ease-out hover:opacity-90 sm:gap-3"
          >
            <img
              src="/images/logo-marhas.webp"
              srcSet="/images/home/logo-marhas-48.webp 1x, /images/home/logo-marhas-96.webp 2x, /images/home/logo-marhas-144.webp 3x"
              alt="Logo SMK Marhas Margahayu"
              width={44}
              height={44}
              decoding="async"
              className={`h-9 w-9 shrink-0 object-contain min-[480px]:h-10 min-[480px]:w-10 lg:h-11 lg:w-11 ${
                useDarkText ? "" : "drop-shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
              }`}
            />

            <span
              className={`hidden min-[420px]:inline-flex flex-col items-start leading-none transition-colors duration-300 ease-out ${
                useDarkText
                  ? "text-[#0a0a0a]"
                  : "text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.28)]"
              }`}
            >
              <span className="font-sans text-[11px] font-extrabold tracking-[0.03em] whitespace-nowrap uppercase sm:text-[13.5px] lg:text-[15px]">
                SMK MARHAS MARGAHAYU
              </span>
              <span className="font-sans mt-1 -ml-[0.5px] text-[7.5px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase opacity-95 sm:mt-1.5 sm:text-[9px] sm:tracking-[0.2em] lg:text-[10px]">
                PUSAT KEUNGGULAN
              </span>
            </span>
          </Link>

          {/* Center Standalone Navbar (supports mouse hover AND iPad/tablet touch tap) */}
          <nav
            ref={navRef}
            aria-label="Navigasi Utama"
            className="relative hidden items-center gap-0.5 rounded-xl px-3 py-2 lg:flex xl:gap-1.5 xl:px-4"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-xl bg-white/95 shadow-[0_10px_28px_rgba(15,23,42,0.10)] backdrop-blur-md transition-opacity duration-300 ease-out lg:backdrop-blur-xl ${
                scrolled || isLightTop ? "opacity-100" : "opacity-0"
              }`}
            />
            {NAV_LINKS.map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") {
                      hoverOpenedAtRef.current[item.label] = Date.now();
                      setOpenDesktopSub(item.label);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === "mouse") {
                      setOpenDesktopSub((prev) =>
                        prev === item.label ? null : prev,
                      );
                    }
                  }}
                  className="relative z-10"
                >
                  <button
                    type="button"
                    aria-expanded={openDesktopSub === item.label}
                    aria-haspopup="menu"
                    onClick={() => {
                      const openedRecentlyByHover =
                        Date.now() -
                          (hoverOpenedAtRef.current[item.label] ?? 0) <
                        450;
                      setOpenDesktopSub((prev) => {
                        if (prev === item.label && openedRecentlyByHover) {
                          return item.label;
                        }
                        return prev === item.label ? null : item.label;
                      });
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-2 text-[13.5px] font-medium whitespace-nowrap tracking-[0.01em] transition-colors duration-300 ease-out xl:px-3.5 xl:text-[14.5px] ${
                      scrolled || isLightTop
                        ? "text-slate-800 hover:bg-slate-100 hover:text-slate-950"
                        : "text-white/95 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`h-3.5 w-3.5 opacity-75 transition-transform duration-200 ${
                        openDesktopSub === item.label ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  <div
                    role="menu"
                    className={`absolute top-full left-0 z-50 min-w-[260px] pt-2.5 transition-all duration-200 ${
                      openDesktopSub === item.label
                        ? "pointer-events-auto visible translate-y-0 opacity-100"
                        : "pointer-events-none invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <div className="rounded-xl bg-white/96 p-2 text-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.14)] backdrop-blur-xl">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.label}
                          prefetch={false} href={sub.href}
                          role="menuitem"
                          onClick={() => setOpenDesktopSub(null)}
                          className="block rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.label}
                  prefetch={false} href={item.href}
                  onClick={(e) => handleHomeTopClick(e, item.href)}
                  className={`relative z-10 rounded-lg px-2.5 py-2 text-[13.5px] font-medium whitespace-nowrap tracking-[0.01em] transition-colors duration-300 ease-out xl:px-3.5 xl:text-[14.5px] ${
                    scrolled || isLightTop
                      ? "text-slate-800 hover:bg-slate-100 hover:text-slate-950"
                      : "text-white/95 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          {/* Right Actions: Desktop Animated Search + Info SPMB + Mobile Dropdown Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari di website SMK Marhas"
              title="Cari berita, lowongan, pengumuman (⌘K)"
              className={`hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 ease-out hover:scale-105 active:scale-95 lg:flex ${
                useDarkText
                  ? "border border-slate-300/80 bg-white/95 text-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.08)] hover:border-slate-400 hover:bg-slate-100 hover:text-slate-950"
                  : "border border-white/25 bg-white/15 text-white shadow-[0_4px_14px_rgba(0,0,0,0.16)] hover:bg-white/25"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>

            <a
              href={spmbUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsHit("spmb_clicks")}
              className={`group inline-flex shrink-0 cursor-pointer rounded-full p-0.5 transition duration-300 ease-out hover:scale-[1.02] active:scale-[0.99] lg:backdrop-blur-md ${
                useDarkText
                  ? "border border-slate-300/90 bg-white/92 shadow-[0_6px_18px_rgba(15,23,42,0.10)]"
                  : "border border-white/30 bg-white/15 shadow-[0_4px_14px_rgba(0,0,0,0.18)]"
              }`}
            >
              <span
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors duration-300 sm:gap-2.5 sm:px-4 sm:py-2 sm:text-[14px] ${
                  useDarkText
                    ? "bg-white text-slate-900 group-hover:bg-slate-900 group-hover:text-white"
                    : "bg-white/15 text-white group-hover:bg-white group-hover:text-slate-900"
                }`}
              >
                <span>Info SPMB</span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45 sm:h-6 sm:w-6 ${
                    useDarkText
                      ? "bg-slate-900 text-white group-hover:bg-[#f4c430] group-hover:text-slate-900"
                      : "bg-[#f4c430] text-slate-900"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3 w-3 -rotate-45"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-dropdown-menu"
              className={`ml-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ease-out lg:hidden ${
                useDarkText
                  ? "border border-slate-300/80 bg-white/95 text-slate-900 shadow-[0_4px_14px_rgba(15,23,42,0.08)]"
                  : "border border-white/25 bg-white/20 text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)] hover:bg-white/30"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.85}
                className="h-4 w-4"
                aria-hidden="true"
              >
                {mobileMenuOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Original Mobile Dropdown Menu with Embedded Search & Smooth Zero-Lag Animation */}
        <div
          id="mobile-dropdown-menu"
          aria-hidden={!mobileMenuOpen}
          className={`relative z-50 mx-auto mt-3 grid max-w-[1440px] transform-gpu transition-[grid-template-rows,opacity,transform,visibility] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
            mobileMenuOpen
              ? "visible grid-rows-[1fr] translate-y-0 opacity-100"
              : "pointer-events-none invisible grid-rows-[0fr] -translate-y-1.5 opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="max-h-[calc(100dvh-100px)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200/80 bg-white p-3 text-slate-900 shadow-[0_18px_40px_rgba(15,23,42,0.16)]">
              {/* Mobile Search Wrapped Inside Dropdown Menu */}
              <div className="mb-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-slate-400 focus-within:bg-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    type="text"
                    value={mobileQuery}
                    onChange={(e) => setMobileQuery(e.target.value)}
                    placeholder="Cari berita, jurusan, info BKK..."
                    aria-label="Cari di website SMK Marhas"
                    className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  {mobileQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMobileQuery("")}
                      aria-label="Hapus kata pencarian"
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-200 text-slate-700 transition hover:bg-slate-300 hover:text-slate-950"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {hasMobileQuery ? (
                <div className="py-1">
                  <PortalSearchResults
                    query={mobileQuery}
                    loading={mobileSearchLoading}
                    results={mobileSearchResults}
                    onNavigate={() => {
                      setMobileQuery("");
                      closeMobileMenu();
                    }}
                    compact
                  />
                </div>
              ) : (
                <nav
                  aria-label="Navigasi Mobile"
                  className="flex flex-col divide-y divide-slate-100"
                >
                  {NAV_LINKS.map((item) =>
                    item.children ? (
                      <div key={item.label} className="py-1">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMobileSub((prev) =>
                              prev === item.label ? null : item.label,
                            )
                          }
                          aria-expanded={openMobileSub === item.label}
                          className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100"
                        >
                          <span>{item.label}</span>
                          <svg
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                              openMobileSub === item.label ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>

                        <div
                          className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                            openMobileSub === item.label
                              ? "grid-rows-[1fr]"
                              : "grid-rows-[0fr]"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="mt-1 mb-1.5 ml-3 flex flex-col gap-1 border-l border-slate-200 pl-3">
                              {item.children.map((sub) => (
                                <Link
                                  key={sub.label}
                                  prefetch={false} href={sub.href}
                                  onClick={closeMobileMenu}
                                  className="rounded-lg px-2.5 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
                                >
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <Link
                        key={item.label}
                        prefetch={false} href={item.href}
                        onClick={(e) => handleHomeTopClick(e, item.href)}
                        className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 hover:text-slate-950"
                      >
                        {item.label}
                      </Link>
                    ),
                  )}
                </nav>
              )}
            </div>
          </div>
        </div>
      </header>

      <PublicSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
