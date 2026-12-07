"use client";

import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  FolderKanban,
  GripVertical,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { type ReadinessSegment } from "@/components/ui/c-chart-21";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/lib/admin-context";
import { extractErrorDisplay } from "@/lib/api";

const ModuleReadinessChart = dynamic(
  () => import("@/components/ui/c-chart-21").then((m) => m.Pattern),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center gap-3 py-4">
        <Skeleton className="h-4 w-40 rounded-full bg-[#111315]/10" />
        <Skeleton className="h-[190px] w-[190px] rounded-full bg-[#111315]/10" />
        <Skeleton className="h-3 w-48 rounded-full bg-[#111315]/10" />
      </div>
    ),
  },
);

interface DashboardStatsResponse {
  kpis: {
    totalPublishedEntities: number;
    announcementsCount: number;
    achievementsCount: number;
    newsCount: number;
    programsCount: number;
    projectsCount: number;
    openJobsCount: number;
    totalApplicationsCount: number;
    newApplicationsCount: number;
    teachersCount: number;
    facilitiesCount: number;
    extracurricularsCount: number;
    galleriesCount: number;
    partnersCount: number;
    testimonialsCount: number;
    faqsCount: number;
    unreadInquiriesCount: number;
    totalInquiriesCount: number;
    mediaCount: number;
    totalMediaBytes?: number;
    pendingReviewCount?: number;
    draftOrPausedCount?: number;
    moduleReadinessPct?: number;
    totalNewsViews: number;
  };
  moduleReadiness?: {
    readinessPct: number;
    totalEntities: number;
    segments: ReadinessSegment[];
  };
  recentInquiries: Array<{
    id: string;
    firstName: string;
    lastName?: string | null;
    email: string;
    subject?: string | null;
    message: string;
    status: string;
    createdAt: string;
  }>;
  recentApplications: Array<{
    id: string;
    applicantName: string;
    whatsapp: string;
    major: string;
    status: string;
    createdAt: string;
    job: { title: string; companyName: string };
  }>;
  recentAuditLogs: Array<{
    id: string;
    actorEmail?: string | null;
    action: string;
    entity: string;
    summary: string;
    createdAt: string;
  }>;
  dailyAnalytics?: Array<{
    date: string;
    pageViews: number;
    newsReads: number;
    bkkViews: number;
    spmbClicks: number;
  }>;
}

function buildSmoothSvgPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    d += ` C ${midX.toFixed(1)} ${curr.y.toFixed(1)}, ${midX.toFixed(1)} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }
  return d;
}

export default function AdminOverviewPage() {
  const { fetchDashboardStats, isDark, showErrorToast } = useAdmin();
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<{
    userMessage: string;
    technicalDetail?: string;
  } | null>(null);
  const [chartMode, setChartMode] = useState<"traffic" | "modules">("traffic");

  const loadStats = useCallback(
    async (force = false) => {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await fetchDashboardStats<DashboardStatsResponse>(force);
        setStats(data);
      } catch (err) {
        const display = extractErrorDisplay(
          err,
          "Gagal memuat ringkasan data dashboard dari server.",
        );
        setLoadError(display);
        showErrorToast(err, "Gagal memuat statistik dashboard.");
      } finally {
        setLoading(false);
      }
    },
    [fetchDashboardStats, showErrorToast],
  );

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadStats();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadStats]);

  const kpis = stats?.kpis;

  const moduleColumns = useMemo(() => {
    const raw = [
      {
        label: "Berita",
        count: kpis?.newsCount ?? 0,
        spmbClicks: 0,
        href: "/admin/berita",
      },
      {
        label: "Prestasi",
        count: kpis?.achievementsCount ?? 0,
        spmbClicks: 0,
        href: "/admin/prestasi",
      },
      {
        label: "BKK",
        count: kpis?.openJobsCount ?? 0,
        spmbClicks: 0,
        href: "/admin/bkk",
      },
      {
        label: "Edaran",
        count: kpis?.announcementsCount ?? 0,
        spmbClicks: 0,
        href: "/admin/pengumuman",
      },
      {
        label: "Guru",
        count: kpis?.teachersCount ?? 0,
        spmbClicks: 0,
        href: "/admin/profil-sekolah",
      },
      {
        label: "Sarana",
        count: kpis?.facilitiesCount ?? 0,
        spmbClicks: 0,
        href: "/admin/profil-sekolah",
      },
      {
        label: "Galeri",
        count: kpis?.galleriesCount ?? 0,
        spmbClicks: 0,
        href: "/admin/profil-sekolah",
      },
    ];

    const max = Math.max(...raw.map((r) => r.count), 1);
    return raw.map((item) => ({
      ...item,
      blocks:
        item.count === 0
          ? 1
          : Math.max(1, Math.min(5, Math.round((item.count / max) * 4) + 1)),
    }));
  }, [kpis]);

  const trafficColumns = useMemo(() => {
    const days = stats?.dailyAnalytics ?? [];
    if (days.length === 0) return [];
    const mapped = days.map((d) => {
      const dt = new Date(`${d.date}T00:00:00`);
      const dayLabel = dt.toLocaleDateString("id-ID", { weekday: "short" });
      const total = d.pageViews + d.newsReads + d.bkkViews;
      return {
        label: dayLabel,
        count: total,
        spmbClicks: d.spmbClicks,
        href: "/admin/berita",
      };
    });
    const max = Math.max(...mapped.map((m) => m.count), 1);
    return mapped.map((item) => ({
      ...item,
      blocks:
        item.count === 0
          ? 1
          : Math.max(1, Math.min(5, Math.round((item.count / max) * 4) + 1)),
    }));
  }, [stats]);

  const activeColumns =
    chartMode === "traffic" && trafficColumns.length === 7
      ? trafficColumns
      : moduleColumns;

  const splinePaths = useMemo(() => {
    const count = activeColumns.length || 1;
    const maxVal = Math.max(...activeColumns.map((c) => c.count), 1);
    const primaryPoints = activeColumns.map((c, idx) => {
      const x = ((idx + 0.5) / count) * 700;
      const ratio = c.count / maxVal;
      const y = 148 - ratio * 110;
      return { x, y };
    });

    const maxClicks = Math.max(
      ...activeColumns.map((c) => c.spmbClicks || 0),
      1,
    );
    const secondaryPoints = activeColumns.map((c, idx) => {
      const x = ((idx + 0.5) / count) * 700;
      const ratio =
        chartMode === "traffic"
          ? (c.spmbClicks || 0) / maxClicks
          : Math.max(0.15, (c.blocks - 1) / 4);
      const y = 152 - ratio * 88;
      return { x, y };
    });

    return {
      primary: buildSmoothSvgPath(primaryPoints),
      secondary: buildSmoothSvgPath(secondaryPoints),
    };
  }, [activeColumns, chartMode]);

  const weeklySpmbClicks = useMemo(
    () =>
      (stats?.dailyAnalytics ?? []).reduce((acc, d) => acc + d.spmbClicks, 0),
    [stats],
  );
  const weeklyVisits = useMemo(
    () =>
      (stats?.dailyAnalytics ?? []).reduce(
        (acc, d) => acc + d.pageViews + d.newsReads + d.bkkViews,
        0,
      ),
    [stats],
  );

  const combinedRows = useMemo(() => {
    const apps = (stats?.recentApplications ?? []).slice(0, 2).map((app) => ({
      id: `app-${app.id}`,
      type: `Pelamar · ${app.applicantName}`,
      module: app.job.companyName,
      date: new Date(app.createdAt).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      status: app.status === "NEW" ? "Baru" : app.status,
      meta: app.major,
      tone: "lime" as const,
      href: "/admin/bkk",
    }));

    const logs = (stats?.recentAuditLogs ?? []).slice(0, 3).map((log) => ({
      id: `log-${log.id}`,
      type: log.summary,
      module: log.entity,
      date: new Date(log.createdAt).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
      status: log.action,
      meta: log.actorEmail?.split("@")[0] || "Admin",
      tone: "coral" as const,
      href: "/admin/pengaturan",
    }));

    return [...apps, ...logs].slice(0, 4);
  }, [stats]);

  const whiteSurface = isDark
    ? "border border-white/[0.07] bg-[#16191f] text-white"
    : "bg-white text-[#111315] shadow-[0_10px_30px_rgba(17,19,21,0.04)]";

  const showInitialSkeleton = loading && !stats;

  return (
    <div className="space-y-5">
      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-xs"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <div>
              <p className="font-bold text-rose-600 dark:text-rose-300">
                {loadError.userMessage}
              </p>
              {loadError.technicalDetail && (
                <p className="mt-0.5 font-mono text-[11px] text-rose-500/80">
                  Detail teknis: {loadError.technicalDetail}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadStats(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Muat Ulang Data
          </button>
        </div>
      )}

      {/* ROW 1 - 4 Structured, Smooth Organic Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Konten Aktif */}
        <Link
          href="/admin/berita"
          className={`group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-[30px] p-6 transition-transform duration-300 hover:-translate-y-0.5 ${whiteSurface}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            className="pointer-events-none absolute -top-4 -right-4 h-36 w-36"
          >
            <path
              d="M 55 0 C 60 36, 95 40, 108 70 C 120 98, 152 104, 180 128 L 180 0 Z"
              fill="#eefbc8"
            />
            <path
              d="M 82 0 C 86 28, 114 32, 125 56 C 136 80, 160 85, 180 104 L 180 0 Z"
              fill="#d8f664"
            />
          </svg>

          <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#d8f664] text-[#111315] shadow-xs transition-transform duration-300 group-hover:scale-105">
            <Clock className="h-4 w-4 stroke-[2.2]" />
          </div>

          <div className="relative z-10 mt-6">
            {showInitialSkeleton ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3.5 w-44" />
              </div>
            ) : (
              <>
                <p className="font-[family-name:var(--font-bricolage)] text-3xl leading-none font-bold tracking-tight">
                  {(kpis?.totalPublishedEntities ?? 0).toLocaleString("id-ID")} konten
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  tayang aktif di website publik
                </p>
              </>
            )}
          </div>
        </Link>

        {/* Card 2: Prestasi & Karya */}
        <Link
          href="/admin/prestasi"
          className={`group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-[30px] p-6 transition-transform duration-300 hover:-translate-y-0.5 ${whiteSurface}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            className="pointer-events-none absolute -top-4 -right-4 h-36 w-36"
          >
            <path
              d="M 55 0 C 62 36, 95 42, 108 72 C 122 100, 152 106, 180 128 L 180 0 Z"
              fill="#fde7d6"
            />
            <path
              d="M 84 0 C 88 28, 116 34, 126 58 C 136 82, 160 86, 180 104 L 180 0 Z"
              fill="#f58d42"
            />
          </svg>

          <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#f58d42] text-white shadow-xs transition-transform duration-300 group-hover:scale-105">
            <FolderKanban className="h-4 w-4 stroke-[2.2]" />
          </div>

          <div className="relative z-10 mt-6">
            {showInitialSkeleton ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-3.5 w-44" />
              </div>
            ) : (
              <>
                <p className="font-[family-name:var(--font-bricolage)] text-3xl leading-none font-bold tracking-tight">
                  {(
                    (kpis?.achievementsCount ?? 0) + (kpis?.projectsCount ?? 0)
                  ).toLocaleString("id-ID")}{" "}
                  karya
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  prestasi juara &amp; proyek jurusan
                </p>
              </>
            )}
          </div>
        </Link>

        {/* Card 3: Quick Create Widget */}
        <div
          className={`relative flex min-h-[196px] flex-col justify-between rounded-[30px] border-2 border-dashed p-5 ${
            isDark
              ? "border-white/15 bg-white/[0.02]"
              : "border-slate-300/80 bg-white/55"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111315] shadow-xs">
              <Zap className="h-4 w-4" />
            </span>
            <span className="rounded-full bg-[#111315] px-3 py-1 text-[10px] font-semibold text-white">
              Pintasan Cepat
            </span>
          </div>

          <div className="my-2 text-center">
            <p className="text-xs font-semibold">Tambah konten &amp; aset baru</p>
            <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
              {[
                { label: "Berita", href: "/admin/berita" },
                { label: "Edaran", href: "/admin/pengumuman" },
                { label: "Pustaka", href: "/admin/pustaka" },
                { label: "BKK", href: "/admin/bkk" },
              ].map((q) => (
                <Link
                  key={q.href}
                  href={q.href}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    isDark
                      ? "bg-white/10 text-white hover:bg-[#d8f664] hover:text-[#111315]"
                      : "bg-white text-[#111315] shadow-2xs hover:bg-[#d8f664]"
                  }`}
                >
                  <Plus className="h-3 w-3" />
                  {q.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <Link
              href="/admin/pustaka"
              title="Buka Pustaka Media Sekolah"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d8f664] text-[#111315] shadow-xs transition-transform hover:scale-105"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </div>
        </div>

        {/* Card 4: BKK & Mitra Industri */}
        <Link
          href="/admin/bkk"
          className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-[30px] bg-gradient-to-br from-[#f69249] to-[#ec7a2b] p-6 text-white shadow-[0_14px_34px_rgba(245,141,66,0.24)] transition-transform duration-300 hover:-translate-y-0.5"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 220 180"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="2"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path d="M -20 130 C 40 95, 110 155, 240 105" />
            <path d="M -20 155 C 50 120, 120 175, 240 130" />
          </svg>

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white/85">
                Bursa Kerja BKK
              </p>
              {showInitialSkeleton ? (
                <Skeleton className="mt-2 h-8 w-28 bg-white/25" />
              ) : (
                <p className="mt-1 font-[family-name:var(--font-bricolage)] text-3xl leading-none font-bold">
                  {kpis?.openJobsCount ?? 0} posisi{" "}
                  <span className="text-xs font-medium text-white/85">
                    aktif
                  </span>
                </p>
              )}
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/22 text-white backdrop-blur-xs transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          <div className="relative z-10 mt-4 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#111315]">
              {kpis?.newApplicationsCount ?? 0} pelamar baru
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#111315]">
              {kpis?.partnersCount ?? 0} mitra industri
            </span>
          </div>
        </Link>
      </div>

      {/* ROW 2 - Stacked Capsule Column Chart (7 cols) + Statistik Kesiapan Modul Sekolah Donut Chart (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Real-Data Stacked Column Chart + Data-Driven Spline Curve */}
        <section
          className={`relative flex flex-col justify-between overflow-hidden rounded-[32px] p-6 sm:p-7 lg:col-span-7 ${whiteSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="grid flex-1 grid-cols-7 text-center text-xs font-medium text-slate-400">
              {activeColumns.map((col) => (
                <span key={col.label} className="truncate px-1">
                  {col.label}
                </span>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <div
                className={`hidden items-center rounded-full p-0.5 text-[10px] font-bold sm:flex ${
                  isDark ? "bg-white/[0.06]" : "bg-[#f4f5f3]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setChartMode("traffic")}
                  className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
                    chartMode === "traffic"
                      ? isDark
                        ? "bg-[#d8f664] text-[#111315]"
                        : "bg-[#111315] text-white"
                      : "text-slate-400"
                  }`}
                >
                  7 Hari
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode("modules")}
                  className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
                    chartMode === "modules"
                      ? isDark
                        ? "bg-[#d8f664] text-[#111315]"
                        : "bg-[#111315] text-white"
                      : "text-slate-400"
                  }`}
                >
                  Modul
                </button>
              </div>
              <button
                type="button"
                onClick={() => void loadStats()}
                title="Segarkan statistik"
                className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition ${
                  isDark
                    ? "bg-white/[0.06] text-slate-300 hover:bg-white/10"
                    : "bg-[#f4f5f3] text-slate-500 hover:text-[#111315]"
                }`}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div
              className={`inline-flex items-center gap-3 rounded-2xl border px-3.5 py-2 ${
                isDark
                  ? "border-white/10 bg-white/[0.04] text-white"
                  : "border-slate-200/70 bg-[#f8f9f7] text-[#111315]"
              }`}
            >
              <GripVertical className="h-3.5 w-3.5 text-slate-400" />
              <p className="text-[11px] font-semibold">
                {chartMode === "traffic"
                  ? "Interaksi 7 hari terakhir:"
                  : "Jangkauan pembaca berita:"}{" "}
                <span className="font-bold">
                  {(chartMode === "traffic"
                    ? weeklyVisits
                    : (kpis?.totalNewsViews ?? 0)
                  ).toLocaleString("id-ID")}{" "}
                  {chartMode === "traffic" ? "kunjungan" : "tayangan"}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-[#f58d42] px-2.5 py-1 text-[10px] font-bold text-white">
                {weeklySpmbClicks.toLocaleString("id-ID")} klik SPMB
              </span>
              <span className="rounded-full bg-[#d8f664] px-2.5 py-1 text-[10px] font-bold text-[#111315]">
                {kpis?.mediaCount ?? 0} aset media
              </span>
            </div>
          </div>

          <div className="relative mt-4 pt-3 pb-1">
            {showInitialSkeleton ? (
              <div className="grid grid-cols-7 items-end gap-3 pt-8">
                {Array.from({ length: 7 }).map((_, idx) => (
                  <Skeleton
                    key={idx}
                    className="w-full rounded-[14px]"
                    style={{ height: `${64 + ((idx * 23) % 85)}px` }}
                  />
                ))}
              </div>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 700 180"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 top-2 h-40 w-full"
                >
                  {splinePaths.primary && (
                    <path
                      d={splinePaths.primary}
                      fill="none"
                      stroke="#f5964f"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  )}
                  {splinePaths.secondary && (
                    <path
                      d={splinePaths.secondary}
                      fill="none"
                      stroke="#cbf149"
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity="0.9"
                    />
                  )}
                </svg>

                <div className="relative z-10 grid grid-cols-7 items-end gap-2 sm:gap-4">
                  {activeColumns.map((col) => (
                    <Link
                      key={col.label}
                      href={col.href}
                      className="group flex flex-col items-center gap-1.5"
                    >
                      <span
                        className={`flex h-9 w-11 items-center justify-center rounded-[14px] text-xs font-bold shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5 sm:w-12 ${
                          isDark
                            ? "bg-[#d8f664] text-[#111315]"
                            : "bg-[#111315] text-white"
                        }`}
                      >
                        {col.count}
                      </span>

                      {Array.from({ length: col.blocks - 1 }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-8 w-11 rounded-[14px] border transition-colors sm:w-12 ${
                            isDark
                              ? "border-white/15 bg-[#16191f] group-hover:border-[#d8f664]/50"
                              : "border-slate-300/85 bg-white group-hover:border-[#111315]/40"
                          }`}
                        />
                      ))}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Right: Statistik Kesiapan Modul Sekolah (Integrated Shadcn + Recharts c-chart-21) */}
        <section
          className={`flex flex-col justify-between rounded-[32px] p-6 sm:p-7 lg:col-span-5 ${
            isDark
              ? "border border-white/[0.08] bg-[#16191f] text-white"
              : "bg-[#e8f89c] text-[#111315] shadow-[0_10px_28px_rgba(180,210,70,0.14)]"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#111315] text-white shadow-sm">
                  <TrendingUp className="h-5 w-5 text-[#d8f664]" />
                  <span
                    className={`absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#d8f664] ring-2 ${
                      isDark ? "ring-[#16191f]" : "ring-[#e8f89c]"
                    }`}
                  />
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-bricolage)] text-base leading-tight font-bold">
                    Statistik kesiapan modul sekolah
                  </h2>
                  <p
                    className={`mt-0.5 text-[11px] font-medium ${
                      isDark ? "text-slate-400" : "text-[#42574d]"
                    }`}
                  >
                    Data real-time dari basis data portal
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#111315] px-2.5 py-1 text-[10px] font-bold text-[#d8f664]">
                {kpis?.pendingReviewCount ?? 0} antrean
              </span>
            </div>

            <div
              className={`mt-3 rounded-[24px] p-4 shadow-2xs ${
                isDark
                  ? "border border-white/[0.06] bg-[#111318]"
                  : "bg-white/80"
              }`}
            >
              {showInitialSkeleton ? (
                <div className="flex flex-col items-center gap-3 py-4">
                  <Skeleton className="h-4 w-40 rounded-full bg-[#111315]/10" />
                  <Skeleton className="h-[190px] w-[190px] rounded-full bg-[#111315]/10" />
                  <Skeleton className="h-3 w-48 rounded-full bg-[#111315]/10" />
                </div>
              ) : (
                <ModuleReadinessChart
                  segments={stats?.moduleReadiness?.segments}
                  readinessPct={
                    stats?.moduleReadiness?.readinessPct ??
                    kpis?.moduleReadinessPct ??
                    100
                  }
                  totalEntities={
                    stats?.moduleReadiness?.totalEntities ??
                    kpis?.totalPublishedEntities ??
                    0
                  }
                />
              )}
            </div>
          </div>

          <Link
            href="/admin/profil-sekolah"
            className={`group mt-4 flex items-center justify-between pt-2 text-xs font-bold ${
              isDark ? "text-slate-200 hover:text-[#d8f664]" : "text-[#111315]"
            }`}
          >
            <span>Lihat rincian kelengkapan modul</span>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                isDark
                  ? "border-white/20 group-hover:border-[#d8f664] group-hover:bg-[#d8f664] group-hover:text-[#111315]"
                  : "border-[#111315]/30 group-hover:bg-[#111315] group-hover:text-white"
              }`}
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </section>
      </div>

      {/* ROW 3 - Activity & Applicant Table (7 cols) + Kotak Masuk Card (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section
          className={`rounded-[32px] p-6 sm:p-7 lg:col-span-7 ${whiteSurface}`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex flex-1 items-center justify-between rounded-full border px-5 py-3 ${
                isDark ? "border-white/10" : "border-slate-200/85"
              }`}
            >
              <div className="flex items-center gap-2.5 text-sm font-bold">
                <FileText className="h-4 w-4 text-slate-400" />
                <span>Aktivitas &amp; Lamaran Terbaru</span>
              </div>
              <Link
                href="/admin/pengaturan"
                className="text-xs font-semibold text-slate-400 transition hover:text-[#111315] dark:hover:text-white"
              >
                Semua Log &rarr;
              </Link>
            </div>

            <Link
              href="/admin/bkk"
              title="Pipeline Pelamar BKK"
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white shadow-sm transition-transform hover:scale-105"
            >
              <Users className="h-4 w-4" />
              <span className="absolute -bottom-0.5 -left-0.5 h-3.5 w-3.5 rounded-full bg-[#d8f664] ring-2 ring-white" />
            </Link>
          </div>

          <div className="mt-5 overflow-x-auto">
            {showInitialSkeleton ? (
              <div className="space-y-3 py-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-xl" />
                ))}
              </div>
            ) : combinedRows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300/80 p-8 text-center text-xs text-slate-400">
                Belum ada log aktivitas atau pelamar BKK yang tercatat di database.
              </div>
            ) : (
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="text-slate-400">
                    <th className="pb-3 font-medium">Rincian</th>
                    <th className="pb-3 font-medium">Tanggal</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 text-right font-medium">Unit</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    isDark ? "divide-white/[0.06]" : "divide-slate-100"
                  }`}
                >
                  {combinedRows.map((row) => (
                    <tr key={row.id} className="group">
                      <td className="py-3 pr-4">
                        <Link
                          href={row.href}
                          className="flex items-center gap-3 font-semibold transition group-hover:opacity-75"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                              row.tone === "lime"
                                ? "bg-[#d8f664] text-[#111315]"
                                : "bg-[#fde7d6] text-[#d96518]"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                          <span className="line-clamp-1">{row.type}</span>
                        </Link>
                      </td>
                      <td className="py-3 pr-4 tabular-nums text-slate-500">
                        {row.date}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isDark
                              ? "bg-white/[0.07] text-slate-200"
                              : "bg-[#f4f5f3] text-[#111315]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              row.tone === "lime"
                                ? "bg-emerald-500"
                                : "bg-[#f58d42]"
                            }`}
                          />
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-medium text-slate-500">
                        {row.module}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Right: Kotak Masuk & Pesan Publik */}
        <section className="flex flex-col justify-between rounded-[32px] bg-[#fce9dc] p-6 text-[#111315] sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#111315] text-white shadow-sm">
                <span className="text-xs font-bold text-[#f58d42]">
                  {kpis?.unreadInquiriesCount ?? 0}
                </span>
                <span className="absolute -right-1 -bottom-1 h-3 w-3 rounded-full bg-[#f58d42] ring-2 ring-[#fce9dc]" />
              </div>
              <h2 className="font-[family-name:var(--font-bricolage)] text-base leading-tight font-bold">
                Kotak masuk &amp;
                <br />
                pesan publik
              </h2>
            </div>

            <div className="mt-5 space-y-2.5">
              {showInitialSkeleton ? (
                <>
                  <Skeleton className="h-16 w-full rounded-2xl bg-white/60" />
                  <Skeleton className="h-16 w-full rounded-2xl bg-white/60" />
                </>
              ) : (
                <>
                  {(stats?.recentInquiries ?? []).slice(0, 2).map((msg) => (
                    <Link
                      key={msg.id}
                      href="/admin/interaksi"
                      className="block rounded-2xl bg-white/85 p-3.5 shadow-2xs transition hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-[#111315]">
                          {msg.firstName} {msg.lastName || ""}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            msg.status === "UNREAD"
                              ? "bg-[#f58d42] text-white"
                              : "bg-[#f4f5f3] text-slate-600"
                          }`}
                        >
                          {msg.status === "UNREAD" ? "Baru" : "Dibaca"}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-slate-600">
                        {msg.message}
                      </p>
                    </Link>
                  ))}

                  {(stats?.recentInquiries ?? []).length === 0 && (
                    <div className="rounded-2xl bg-white/75 p-4 text-xs text-slate-600">
                      Belum ada pesan baru dari halaman Kontak website.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <Link
            href="/admin/interaksi"
            className="group mt-5 flex items-center justify-between pt-2 text-xs font-bold text-[#111315]"
          >
            <span>
              Buka kotak masuk ({kpis?.unreadInquiriesCount ?? 0} belum dibaca)
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111315]/30 transition group-hover:bg-[#111315] group-hover:text-white">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </section>
      </div>
    </div>
  );
}
