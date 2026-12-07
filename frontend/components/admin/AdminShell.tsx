"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  HardDrive,
  Home,
  Info,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ToggleTheme } from "@/components/lightswind/toggle-theme";
import { useAdmin } from "@/lib/admin-context";

type AdminRole = "SUPER_ADMIN" | "HUMAS_EDITOR" | "BKK_OFFICER" | "SPMB_PANITIA";

interface NavItem {
  label: string;
  category: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: "unreadInquiries" | "newApplications";
  roles: AdminRole[];
}

const ALL_ROLES: AdminRole[] = [
  "SUPER_ADMIN",
  "HUMAS_EDITOR",
  "BKK_OFFICER",
  "SPMB_PANITIA",
];

const NAV_ITEMS: NavItem[] = [
  {
    label: "Ringkasan",
    category: "Utama",
    href: "/admin",
    icon: Home,
    roles: ALL_ROLES,
  },
  {
    label: "Pengumuman",
    category: "Publikasi",
    href: "/admin/pengumuman",
    icon: Megaphone,
    roles: ALL_ROLES,
  },
  {
    label: "Berita Sekolah",
    category: "Publikasi",
    href: "/admin/berita",
    icon: Newspaper,
    roles: ["SUPER_ADMIN", "HUMAS_EDITOR"],
  },
  {
    label: "Prestasi Siswa",
    category: "Publikasi",
    href: "/admin/prestasi",
    icon: Award,
    roles: ["SUPER_ADMIN", "HUMAS_EDITOR"],
  },
  {
    label: "Jurusan & Karya",
    category: "Profil & Aset",
    href: "/admin/jurusan",
    icon: Cpu,
    roles: ["SUPER_ADMIN", "HUMAS_EDITOR"],
  },
  {
    label: "Profil & Sarana",
    category: "Profil & Aset",
    href: "/admin/profil-sekolah",
    icon: Building2,
    roles: ["SUPER_ADMIN", "HUMAS_EDITOR"],
  },
  {
    label: "Pustaka Media",
    category: "Profil & Aset",
    href: "/admin/pustaka",
    icon: HardDrive,
    roles: ALL_ROLES,
  },
  {
    label: "Bursa Kerja BKK",
    category: "Karier & Layanan",
    href: "/admin/bkk",
    icon: Briefcase,
    badgeKey: "newApplications",
    roles: ["SUPER_ADMIN", "BKK_OFFICER"],
  },
  {
    label: "Interaksi & Mitra",
    category: "Karier & Layanan",
    href: "/admin/interaksi",
    icon: MessageSquareText,
    badgeKey: "unreadInquiries",
    roles: ALL_ROLES,
  },
  {
    label: "Pengaturan",
    category: "Sistem & Referensi",
    href: "/admin/pengaturan",
    icon: Settings,
    roles: ALL_ROLES,
  },
  {
    label: "Panduan & API",
    category: "Sistem & Referensi",
    href: "/admin/panduan",
    icon: BookOpen,
    roles: ALL_ROLES,
  },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authReady,
    isDark,
    setDarkTheme,
    logout,
    badges,
    toasts,
    dismissToast,
    confirmDialog,
    confirmAction,
    resolveConfirm,
  } = useAdmin();

  // Default expanded = true so sidebar feels generous, readable, and substantial
  const [isExpanded, setIsExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [clockText, setClockText] = useState("");
  const [dateText, setDateText] = useState("");

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
      setDateText(
        now.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          weekday: "short",
        }),
      );
    };
    const raf = window.requestAnimationFrame(updateClock);
    const timer = window.setInterval(updateClock, 30_000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user && !isLoginRoute) {
      router.replace("/admin/login");
    } else if (user && isLoginRoute) {
      router.replace("/admin");
    }
  }, [authReady, user, isLoginRoute, router]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, [isDark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        if (confirmDialog) {
          e.stopImmediatePropagation();
          resolveConfirm(false);
          return;
        }
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmDialog, resolveConfirm]);

  const visibleNavItems = useMemo(() => {
    if (!user) return NAV_ITEMS;
    return NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  }, [user]);

  const activeIndex = useMemo(() => {
    if (pathname === "/admin") return 0;
    const found = visibleNavItems.findIndex(
      (item) => item.href !== "/admin" && pathname?.startsWith(item.href),
    );
    return found >= 0 ? found : 0;
  }, [pathname, visibleNavItems]);

  const currentNav = visibleNavItems[activeIndex] ?? visibleNavItems[0] ?? NAV_ITEMS[0];

  const groupedNavSections = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    for (const item of visibleNavItems) {
      const list = map.get(item.category) || [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [visibleNavItems]);

  const filteredCmd = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return visibleNavItems;
    return visibleNavItems.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q),
    );
  }, [cmdQuery, visibleNavItems]);

  const groupedCmdSections = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    for (const item of filteredCmd) {
      const list = map.get(item.category) || [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [filteredCmd]);

  const quickCreateHref =
    user?.role === "BKK_OFFICER"
      ? "/admin/bkk"
      : user?.role === "SPMB_PANITIA"
        ? "/admin/pengumuman"
        : "/admin/berita";

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (!authReady || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#f4f5f3]">
        <div className="flex items-center gap-3 rounded-full bg-white px-5 py-3 shadow-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#111315] border-t-transparent" />
          <p className="text-xs font-semibold text-slate-600">
            Memuat ruang kerja...
          </p>
        </div>
      </div>
    );
  }

  const firstName = user.fullName.split(" ")[0] || "Admin";
  const initials = user.fullName
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  const totalAlerts = badges.unreadInquiries + badges.newApplications;

  const handleLogout = async () => {
    const accepted = await confirmAction({
      badgeText: "Konfirmasi Keluar",
      title: "Keluar dari sesi Portal Admin?",
      description:
        "Sesi aktif Anda di perangkat ini akan diakhiri. Pastikan seluruh perubahan konten telah disimpan sebelum keluar.",
      confirmLabel: "Ya, Keluar Sesi",
      cancelLabel: "Tetap di Portal",
      tone: "warning",
    });
    if (!accepted) return;
    setMobileOpen(false);
    setCmdOpen(false);
    await logout();
    router.replace("/admin/login");
  };

  /**
   * Unified Smooth Liquid-Notch Sidebar
   * - Expanded (default): 256px wide, detached top brand capsule + dark #111315 rounded-[38px] body
   *   with smooth gliding C2 Bezier cutout notch cradling a full white capsule pill + readable labels.
   * - Compact Rail: Upsized 78px wide (substantial, bold 64px logo circle + 42px active puck).
   */
  const renderSidebar = (isMobileDrawer = false) => {
    const expanded = isMobileDrawer ? true : isExpanded;

    return (
      <aside
        aria-label="Navigasi Admin"
        className={`relative z-30 flex h-full shrink-0 flex-col transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none ${
          expanded ? "w-[256px]" : "w-[82px] items-center"
        }`}
      >
        {/* Top Detached Brand Capsule / Emblem */}
        {expanded ? (
          <div className="flex h-[64px] w-full shrink-0 items-center justify-between gap-2 rounded-full bg-[#111315] px-4 text-white shadow-[0_10px_26px_rgba(17,19,21,0.14)]">
            <Link href="/admin" className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                <img
                  src="/images/logo-marhas.webp"
                  alt="SMK Marhas"
                  className="h-7 w-7 object-contain"
                />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="block truncate font-[family-name:var(--font-bricolage)] text-[15.5px] font-extrabold tracking-tight text-white">
                  SMK MARHAS
                </span>
                <span className="block truncate text-[11px] font-medium text-white/55">
                  Admin Workspace
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() =>
                isMobileDrawer ? setMobileOpen(false) : setIsExpanded(false)
              }
              title="Kecilkan Sidebar"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/[0.07] text-white/70 transition hover:bg-white/15 hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            title="Perluas Sidebar"
            className="group flex h-[64px] w-[64px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#111315] shadow-[0_10px_26px_rgba(17,19,21,0.16)] transition-transform duration-300 hover:scale-[1.04]"
          >
            <img
              src="/images/logo-marhas.webp"
              alt="SMK Marhas"
              className="h-8 w-8 object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        )}

        {/* Main Dark Capsule Body with Categorized Menu Sections */}
        <div
          className={`relative mt-3.5 flex min-h-0 flex-1 flex-col justify-between bg-[#111315] text-white shadow-[0_16px_38px_rgba(17,19,21,0.16)] ${
            expanded
              ? "w-full rounded-[34px] pt-4 pb-3.5"
              : "w-[74px] items-center rounded-full pt-4 pb-3.5"
          }`}
        >
          {/* Categorized Navigation Track */}
          {expanded ? (
            <nav className="min-h-0 w-full flex-1 overflow-y-auto px-3">
              {groupedNavSections.map(([categoryName, items], groupIdx) => {
                const isBottomSystem = categoryName === "Sistem & Referensi";
                return (
                  <div
                    key={categoryName}
                    className={
                      groupIdx > 0
                        ? `mt-2.5 border-t pt-2.5 ${
                            isBottomSystem
                              ? "border-white/[0.11]"
                              : "border-white/[0.06]"
                          }`
                        : ""
                    }
                  >
                    <p className="mb-1 px-3.5 text-[10px] font-bold tracking-[0.12em] uppercase text-white/40">
                      {categoryName}
                    </p>
                    <div className="space-y-0.5">
                      {items.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.href === currentNav.href;
                        const count = item.badgeKey ? badges[item.badgeKey] : 0;

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex h-[38px] w-full items-center justify-between rounded-full px-3.5 text-[12.5px] transition-all duration-200 ${
                              isActive
                                ? "bg-white font-bold text-[#111315] shadow-[0_6px_18px_rgba(0,0,0,0.22)]"
                                : "font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Icon
                                className={`h-[17px] w-[17px] shrink-0 ${
                                  isActive
                                    ? "stroke-[2.2] text-[#0f6e47]"
                                    : "stroke-[1.9]"
                                }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </span>

                            {count > 0 ? (
                              <span
                                className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  isActive
                                    ? "bg-[#d8f664] text-[#111315]"
                                    : "bg-[#f58d42] text-white"
                                }`}
                              >
                                {count}
                              </span>
                            ) : isActive ? (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0f6e47]" />
                            ) : null}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          ) : (
            <nav className="relative flex w-full flex-col items-center">
              {groupedNavSections.map(([categoryName, items], groupIdx) => (
                <div
                  key={categoryName}
                  className="flex w-full flex-col items-center"
                >
                  {groupIdx > 0 && (
                    <span className="my-1.5 h-px w-6 rounded-full bg-white/12" />
                  )}
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.href === currentNav.href;
                    const count = item.badgeKey ? badges[item.badgeKey] : 0;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group relative z-20 flex h-[37px] w-full items-center justify-center"
                      >
                        <span
                          className={`relative flex h-[34px] w-[34px] items-center justify-center rounded-full transition-all duration-200 ${
                            isActive
                              ? "bg-white text-[#111315] shadow-[0_6px_16px_rgba(0,0,0,0.25)]"
                              : "text-white/65 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px] stroke-[2]" />

                          {count > 0 && !isActive && (
                            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#f58d42] ring-2 ring-[#111315]" />
                          )}
                        </span>

                        {/* Floating Category + Label Tooltip on Hover */}
                        <span className="pointer-events-none invisible absolute left-[82px] z-50 flex items-center gap-2 rounded-2xl bg-[#111315] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-xl ring-1 ring-white/10 transition-all duration-200 group-hover:visible group-hover:translate-x-1 group-hover:opacity-100">
                          <span className="text-[10px] font-bold tracking-wider uppercase text-[#d8f664]">
                            {item.category}
                          </span>
                          <span className="text-white/30">/</span>
                          <span>{item.label}</span>
                          {count > 0 && (
                            <span className="rounded-full bg-[#d8f664] px-1.5 py-0.2 text-[10px] font-bold text-[#111315]">
                              {count}
                            </span>
                          )}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          )}

          {/* Bottom Operator Profile & Controls */}
          {expanded ? (
            <div className="relative z-20 mx-3.5 mt-3 flex items-center justify-between rounded-full bg-white/[0.07] p-2 pr-3">
              <Link
                href="/admin/pengaturan"
                className="flex min-w-0 items-center gap-2.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#111315] shadow-xs">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {firstName}
                  </p>
                  <p className="truncate text-[10px] font-medium text-white/55">
                    {user.role.replace("_", " ")}
                  </p>
                </div>
              </Link>

              <div className="flex shrink-0 items-center gap-1">
                <ToggleTheme
                  animationType="circle-spread"
                  duration={520}
                  isDark={isDark}
                  onThemeChange={setDarkTheme}
                  className="h-8 w-8 text-white/65 hover:bg-white/12 hover:text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  title="Keluar Sesi"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/65 transition hover:bg-rose-500/20 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-20 flex flex-col items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                title="Perluas Sidebar"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/65 transition hover:bg-white/10 hover:text-white"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>

              <ToggleTheme
                animationType="circle-spread"
                duration={520}
                isDark={isDark}
                onThemeChange={setDarkTheme}
                className="h-9 w-9 text-white/65 hover:bg-white/10 hover:text-white"
              />

              <Link
                href="/admin/pengaturan"
                title={`${user.fullName} (${user.role.replace("_", " ")})`}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#111315] shadow-sm transition-transform hover:scale-105"
              >
                {initials}
              </Link>

              <button
                type="button"
                onClick={() => void handleLogout()}
                title="Keluar Sesi"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/65 transition hover:bg-rose-500/20 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    );
  };

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden font-sans ${
        isDark
          ? "dark bg-[#0d0f12] text-slate-100"
          : "bg-[#f4f5f3] text-[#111315]"
      }`}
    >
      {/* Desktop Sidebar */}
      <div className="hidden h-full shrink-0 py-4 pr-2 pl-5 md:block">
        {renderSidebar(false)}
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full p-3">{renderSidebar(true)}</div>
        </div>
      )}

      {/* Right Main Workspace (Floating Capsule Top Header + Independent Scrollable Canvas) */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        {/* Smooth Borderless Floating Capsule Header */}
        <header className="z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Greeting / Context */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className={`flex h-10 w-10 items-center justify-center rounded-full md:hidden ${
                isDark
                  ? "bg-white/10 text-white"
                  : "bg-white text-[#111315] shadow-xs"
              }`}
            >
              <Menu className="h-4 w-4" />
            </button>

            {pathname === "/admin" ? (
              <div>
                <h1 className="font-[family-name:var(--font-bricolage)] text-xl leading-tight font-bold tracking-tight sm:text-2xl">
                  Halo, {firstName}{" "}
                  <span aria-hidden="true" className="inline-block">
                    👋
                  </span>
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  Senang melihat Anda kembali di portal redaksi SMK Marhas!
                </p>
              </div>
            ) : (
              <div
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs shadow-[0_4px_18px_rgba(17,19,21,0.03)] ${
                  isDark
                    ? "bg-[#16191f] text-slate-200"
                    : "bg-white text-[#111315]"
                }`}
              >
                <Link
                  href="/admin"
                  className="font-medium text-slate-400 transition hover:opacity-80"
                >
                  Beranda
                </Link>
                <span className="text-slate-400/60">/</span>
                <span className="hidden font-medium text-slate-400 sm:inline">
                  {currentNav.category}
                </span>
                <span className="hidden text-slate-400/60 sm:inline">/</span>
                <span className="font-semibold">{currentNav.label}</span>
              </div>
            )}
          </div>

          {/* Right: Floating White Capsule Cluster */}
          <div className="flex items-center gap-2.5">
            {/* Dual Capsule: [ Beranda | + Tambah Konten ] */}
            <div
              className={`hidden items-center gap-1.5 rounded-full p-1 pl-3.5 text-xs shadow-[0_4px_18px_rgba(17,19,21,0.03)] xl:flex ${
                isDark ? "bg-[#16191f]" : "bg-white"
              }`}
            >
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 pr-2 font-semibold transition hover:opacity-75"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Beranda</span>
              </Link>
              <Link
                href={quickCreateHref}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold transition ${
                  isDark
                    ? "bg-white/10 text-white hover:bg-[#d8f664] hover:text-[#111315]"
                    : "bg-[#f4f5f3] text-[#111315] hover:bg-[#d8f664]"
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Konten</span>
              </Link>
            </div>

            {/* Search Capsule */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className={`hidden w-44 cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-left text-xs shadow-[0_4px_18px_rgba(17,19,21,0.03)] transition md:flex lg:w-56 ${
                isDark
                  ? "bg-[#16191f] text-slate-400 hover:bg-white/10"
                  : "bg-white text-slate-400 hover:text-[#111315]"
              }`}
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="flex-1 truncate">Cari modul...</span>
              <kbd
                className={`hidden rounded-md px-1.5 py-0.5 font-mono text-[10px] lg:inline ${
                  isDark
                    ? "bg-white/10 text-slate-300"
                    : "bg-[#f4f5f3] text-slate-500"
                }`}
              >
                ⌘K
              </kbd>
            </button>

            {/* Circular Notification Bell */}
            <Link
              href={
                badges.newApplications > 0 ? "/admin/bkk" : "/admin/interaksi"
              }
              title={
                totalAlerts > 0
                  ? `${totalAlerts} notifikasi masuk`
                  : "Kotak Masuk & Lamaran"
              }
              className={`relative flex h-10 w-10 items-center justify-center rounded-full shadow-[0_4px_18px_rgba(17,19,21,0.03)] transition hover:scale-105 ${
                isDark
                  ? "bg-[#16191f] text-slate-200"
                  : "bg-white text-[#111315]"
              }`}
            >
              <Bell className="h-4 w-4" />
              {totalAlerts > 0 && (
                <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#f58d42]" />
              )}
            </Link>

            {/* Lightswind Circle-Spread Theme Toggle */}
            <ToggleTheme
              animationType="circle-spread"
              duration={520}
              isDark={isDark}
              onThemeChange={setDarkTheme}
              className={`h-10 w-10 shadow-[0_4px_18px_rgba(17,19,21,0.03)] hover:scale-105 ${
                isDark
                  ? "bg-[#16191f] text-slate-200 hover:bg-white/10"
                  : "bg-white text-[#111315] hover:bg-slate-50"
              }`}
            />

            {/* Clock Capsule + Date */}
            {clockText && (
              <div
                className={`hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold tabular-nums shadow-[0_4px_18px_rgba(17,19,21,0.03)] sm:flex ${
                  isDark ? "bg-[#16191f] text-white" : "bg-white text-[#111315]"
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>{clockText}</span>
                {dateText && (
                  <span className="hidden font-normal text-slate-400 2xl:inline">
                    · {dateText}
                  </span>
                )}
              </div>
            )}

            {/* Live Website Capsule */}
            <Link
              href="/"
              target="_blank"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                isDark
                  ? "bg-[#d8f664] text-[#111315] hover:bg-[#e3fa82]"
                  : "bg-[#111315] text-white shadow-[0_6px_18px_rgba(17,19,21,0.12)] hover:bg-[#252930]"
              }`}
            >
              <span className="hidden sm:inline">Website</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Independent Smooth Scrollable Canvas */}
        <main className="flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px] pb-8">{children}</div>
        </main>
      </div>

      {/* Command Palette (⌘K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-20 backdrop-blur-xs"
          onClick={() => setCmdOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md overflow-hidden rounded-[26px] border p-2 shadow-2xl ${
              isDark
                ? "border-white/10 bg-[#16191f] text-white"
                : "border-slate-200/70 bg-white text-[#111315]"
            }`}
          >
            <div
              className={`flex items-center gap-2.5 rounded-full px-4 py-2.5 ${
                isDark ? "bg-white/[0.06]" : "bg-[#f4f5f3]"
              }`}
            >
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Loncat cepat ke modul..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <div className="mt-2 max-h-80 space-y-3 overflow-y-auto px-1 py-1">
              {groupedCmdSections.map(([catName, catItems]) => (
                <div key={catName}>
                  <p className="mb-1 px-3.5 text-[10px] font-bold tracking-wider uppercase text-slate-400">
                    {catName}
                  </p>
                  <div className="space-y-0.5">
                    {catItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => {
                            setCmdOpen(false);
                            setCmdQuery("");
                            router.push(item.href);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-2 text-left text-xs transition ${
                            isDark ? "hover:bg-white/8" : "hover:bg-[#f4f5f3]"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 font-semibold">
                            <Icon className="h-4 w-4 text-slate-400" />
                            {item.label}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Global Verification & Status Confirmation Modal */}
      {confirmDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => resolveConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md overflow-hidden rounded-[28px] border p-6 shadow-2xl ${
              isDark
                ? "border-white/12 bg-[#16191f] text-white"
                : "border-slate-200 bg-white text-[#111315]"
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  confirmDialog.tone === "danger"
                    ? "bg-rose-500/15 text-rose-500"
                    : confirmDialog.tone === "info"
                      ? "bg-[#0f6e47]/15 text-[#0f6e47]"
                      : "bg-amber-500/15 text-amber-500"
                }`}
              >
                {confirmDialog.tone === "info" ? (
                  <Info className="h-5 w-5" />
                ) : (
                  <AlertTriangle className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                {confirmDialog.badgeText && (
                  <span
                    className={`mb-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                      confirmDialog.tone === "danger"
                        ? "bg-rose-500/15 text-rose-500"
                        : confirmDialog.tone === "info"
                          ? "bg-emerald-500/15 text-emerald-600"
                          : "bg-amber-500/15 text-amber-600"
                    }`}
                  >
                    {confirmDialog.badgeText}
                  </span>
                )}
                <h2
                  id="confirm-dialog-title"
                  className="font-[family-name:var(--font-bricolage)] text-base leading-snug font-bold"
                >
                  {confirmDialog.title}
                </h2>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {confirmDialog.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isDark
                    ? "border-white/12 bg-white/5 text-slate-200 hover:bg-white/10"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {confirmDialog.cancelLabel || "Batal"}
              </button>
              <button
                type="button"
                onClick={() => resolveConfirm(true)}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-bold shadow-sm transition ${
                  confirmDialog.tone === "danger"
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : confirmDialog.tone === "info"
                      ? "bg-[#0f6e47] text-white hover:bg-[#094e32]"
                      : "bg-[#f58d42] text-white hover:bg-[#e17b32]"
                }`}
              >
                {confirmDialog.confirmLabel || "Ya, Lanjutkan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smooth Capsule Toast Stack (Clear user message + technical code for admin) */}
      <div className="fixed right-5 bottom-5 z-[65] flex max-w-md flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => dismissToast(t.id)}
            className={`flex cursor-pointer items-start gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl transition ${
              t.tone === "error"
                ? "bg-rose-600 text-white"
                : "bg-[#111315] text-white"
            }`}
          >
            {t.tone === "error" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-white" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d8f664]" />
            )}
            <div className="min-w-0">
              <p className="leading-snug">{t.message}</p>
              {t.detail && (
                <p className="mt-1 font-mono text-[10px] font-normal text-white/80">
                  {t.detail}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
