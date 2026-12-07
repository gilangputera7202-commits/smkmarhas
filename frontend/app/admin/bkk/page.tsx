"use client";

import {
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  StickyNote,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect, { type AdminSelectOption } from "@/components/admin/AdminSelect";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { Skeleton } from "@/components/ui/skeleton";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

type JobMajor = "SEMUA" | "PPLG" | "TEKNIK_MESIN";
type JobType = "FULL_TIME" | "MAGANG_PKL";
type JobStatus = "OPEN" | "CLOSED" | "DRAFT";
type BkkPosterCategory = "LOWONGAN" | "MAGANG" | "CAMPUS_HIRING" | "INFO_BKK";
type ApplicationStatus =
  | "NEW"
  | "REVIEWING"
  | "INTERVIEW"
  | "ACCEPTED"
  | "REJECTED";

interface BkkPosterRecord {
  id: string;
  title: string;
  companyName: string;
  category: BkkPosterCategory;
  imageUrl: string;
  caption: string | null;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

const POSTER_CATEGORY_OPTIONS: AdminSelectOption[] = [
  { value: "LOWONGAN", label: "Lowongan Kerja", tone: "info" },
  { value: "MAGANG", label: "Program Magang / PKL", tone: "success" },
  { value: "CAMPUS_HIRING", label: "Campus Hiring", tone: "accent" },
  { value: "INFO_BKK", label: "Info & Pembekalan BKK", tone: "warning" },
];

interface BkkJobRecord {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  companyLogo: string | null;
  major: JobMajor;
  jobType: JobType;
  location: string;
  cityTag: string;
  salaryRange: string;
  quota: string;
  deadline?: string | null;
  deadlineLabel: string;
  summary: string;
  skills: string[];
  requirements: string[];
  documents: string[];
  isUrgent: boolean;
  status: JobStatus;
  _count?: { applications: number };
}

interface BkkApplicantRecord {
  id: string;
  trackingCode: string | null;
  applicantName: string;
  whatsapp: string;
  email: string | null;
  batchClass: string | null;
  major: string;
  cvUrl: string | null;
  portfolioUrl: string | null;
  coverNote: string | null;
  adminNotes: string | null;
  status: ApplicationStatus;
  createdAt: string;
  job: { id: string; title: string; companyName: string };
}

const APP_STATUS_OPTIONS: AdminSelectOption[] = [
  { value: "NEW", label: "NEW - Lamaran Masuk", tone: "info" },
  { value: "REVIEWING", label: "REVIEWING - Sedang Ditinjau", tone: "warning" },
  { value: "INTERVIEW", label: "INTERVIEW - Panggilan Tes/Wawancara", tone: "accent" },
  { value: "ACCEPTED", label: "ACCEPTED - Lolos / Diterima", tone: "success" },
  { value: "REJECTED", label: "REJECTED - Tidak Lolos", tone: "danger" },
];

const IMPORTANT_APP_STATUSES: ApplicationStatus[] = [
  "INTERVIEW",
  "ACCEPTED",
  "REJECTED",
];

function csvCell(value: string | null | undefined): string {
  const safe = (value ?? "").replace(/\r?\n/g, " ").replace(/"/g, '""');
  return `"${safe}"`;
}

export default function AdminBkkPage() {
  const {
    adminRequest,
    showToast,
    showErrorToast,
    confirmAction,
    refreshBadges,
  } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [tab, setTab] = useState<"posters" | "jobs" | "applicants">("posters");
  const [posters, setPosters] = useState<BkkPosterRecord[]>([]);
  const [jobs, setJobs] = useState<BkkJobRecord[]>([]);
  const [applicants, setApplicants] = useState<BkkApplicantRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Poster CRUD modal state
  const [posterModal, setPosterModal] = useState(false);
  const [editingPoster, setEditingPoster] = useState<BkkPosterRecord | null>(
    null,
  );
  const [savingPoster, setSavingPoster] = useState(false);
  const [pTitle, setPTitle] = useState("");
  const [pCompany, setPCompany] = useState("");
  const [pCategory, setPCategory] = useState<BkkPosterCategory>("LOWONGAN");
  const [pImageUrl, setPImageUrl] = useState("");
  const [pCaption, setPCaption] = useState("");
  const [pLinkUrl, setPLinkUrl] = useState("");
  const [pSortOrder, setPSortOrder] = useState(0);
  const [pIsActive, setPIsActive] = useState(true);

  // Applicant filters
  const [appSearch, setAppSearch] = useState("");
  const [appJobFilter, setAppJobFilter] = useState("ALL");
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");

  // Note / detail modal for applicant
  const [noteModalApp, setNoteModalApp] = useState<BkkApplicantRecord | null>(
    null,
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [noteStatusDraft, setNoteStatusDraft] =
    useState<ApplicationStatus>("NEW");
  const [savingNote, setSavingNote] = useState(false);

  const [jobModal, setJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState<BkkJobRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyLogo, setCompanyLogo] = useState("/images/partners/toyota.svg");
  const [major, setMajor] = useState<JobMajor>("TEKNIK_MESIN");
  const [jobType, setJobType] = useState<JobType>("FULL_TIME");
  const [location, setLocation] = useState("Bandung, Jawa Barat");
  const [cityTag, setCityTag] = useState("Bandung");
  const [salaryRange, setSalaryRange] = useState("Kompetitif + BPJS");
  const [quota, setQuota] = useState("10 Kandidat");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineLabel, setDeadlineLabel] = useState("30 Des 2026");
  const [summary, setSummary] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [reqsText, setReqsText] = useState("");
  const [docsText, setDocsText] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [status, setStatus] = useState<JobStatus>("OPEN");

  const loadBkk = useCallback(async () => {
    setLoading(true);
    try {
      const [postersData, jobsData, appsData] = await Promise.all([
        adminRequest<BkkPosterRecord[]>("/admin/bkk-posters"),
        adminRequest<BkkJobRecord[]>("/admin/bkk-jobs"),
        adminRequest<BkkApplicantRecord[]>("/admin/bkk-applications"),
      ]);
      setPosters(postersData);
      setJobs(jobsData);
      setApplicants(appsData);
      await refreshBadges();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data BKK.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, refreshBadges, showToast]);

  const activePosterCount = useMemo(
    () => posters.filter((p) => p.isActive).length,
    [posters],
  );

  const openCreatePoster = () => {
    setEditingPoster(null);
    setPTitle("");
    setPCompany("");
    setPCategory("LOWONGAN");
    setPImageUrl("");
    setPCaption("");
    setPLinkUrl("#lowongan");
    setPSortOrder(posters.length + 1);
    setPIsActive(activePosterCount < 10);
    setPosterModal(true);
  };

  const openEditPoster = (item: BkkPosterRecord) => {
    setEditingPoster(item);
    setPTitle(item.title);
    setPCompany(item.companyName);
    setPCategory(item.category);
    setPImageUrl(item.imageUrl);
    setPCaption(item.caption || "");
    setPLinkUrl(item.linkUrl || "");
    setPSortOrder(item.sortOrder);
    setPIsActive(item.isActive);
    setPosterModal(true);
  };

  const handleSavePoster = async (e: FormEvent) => {
    e.preventDefault();
    if (!pImageUrl.trim()) {
      showToast("Unggah atau pilih gambar poster lowongan terlebih dahulu.", "error");
      return;
    }
    setSavingPoster(true);
    try {
      const payload = {
        title: pTitle.trim(),
        companyName: pCompany.trim(),
        category: pCategory,
        imageUrl: pImageUrl.trim(),
        caption: pCaption.trim() || undefined,
        linkUrl: pLinkUrl.trim() || undefined,
        sortOrder: Number(pSortOrder) || 0,
        isActive: pIsActive,
      };
      if (editingPoster) {
        await adminRequest(`/admin/bkk-posters/${editingPoster.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Poster lowongan BKK diperbarui.");
      } else {
        await adminRequest("/admin/bkk-posters", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Poster lowongan BKK ditambahkan ke etalase atas.");
      }
      setPosterModal(false);
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal menyimpan poster lowongan BKK.");
    } finally {
      setSavingPoster(false);
    }
  };

  const togglePosterActive = async (item: BkkPosterRecord) => {
    const nextActive = !item.isActive;
    if (nextActive && activePosterCount >= 10) {
      showToast(
        "Maksimal 10 poster lowongan aktif yang dapat dipajang bersamaan. Nonaktifkan salah satu poster lain terlebih dahulu.",
        "error",
      );
      return;
    }
    const ok = await confirmAction({
      badgeText: nextActive ? "Tampilkan Poster" : "Sembunyikan Poster",
      title: nextActive
        ? `Tampilkan poster "${item.title}" di etalase atas BKK?`
        : `Sembunyikan poster "${item.title}" dari etalase publik?`,
      description: nextActive
        ? "Poster akan langsung tampil di grid bagian atas halaman /bursa-kerja."
        : "Poster tetap tersimpan di admin namun tidak tampil di halaman publik.",
      confirmLabel: nextActive ? "Tampilkan" : "Sembunyikan",
      tone: nextActive ? "info" : "warning",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/bkk-posters/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      showToast(
        nextActive
          ? "Poster diaktifkan di etalase /bursa-kerja."
          : "Poster dinonaktifkan.",
      );
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal mengubah status tayang poster.");
    }
  };

  const deletePoster = async (item: BkkPosterRecord) => {
    const ok = await confirmAction({
      badgeText: "Hapus Poster BKK",
      title: `Hapus poster "${item.title}"?`,
      description:
        "Poster ini akan dihapus dari etalase atas halaman /bursa-kerja.",
      confirmLabel: "Hapus Poster",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/bkk-posters/${item.id}`, {
        method: "DELETE",
      });
      showToast("Poster lowongan BKK dihapus.");
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus poster lowongan BKK.");
    }
  };

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadBkk();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadBkk]);

  const filteredApplicants = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applicants.filter((app) => {
      if (appJobFilter !== "ALL" && app.job.id !== appJobFilter) return false;
      if (appStatusFilter !== "ALL" && app.status !== appStatusFilter) {
        return false;
      }
      if (q) {
        return (
          app.applicantName.toLowerCase().includes(q) ||
          app.whatsapp.toLowerCase().includes(q) ||
          (app.trackingCode || "").toLowerCase().includes(q) ||
          app.job.title.toLowerCase().includes(q) ||
          app.job.companyName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applicants, appJobFilter, appStatusFilter, appSearch]);

  const handleExportCsv = () => {
    if (filteredApplicants.length === 0) {
      showToast("Tidak ada data pelamar untuk diekspor.", "error");
      return;
    }

    const headers = [
      "Kode Lamaran",
      "Nama Pelamar",
      "Jurusan",
      "Kelas / Angkatan",
      "WhatsApp",
      "Email",
      "Posisi Dilamar",
      "Perusahaan",
      "Status Seleksi",
      "Tautan CV PDF",
      "Portofolio",
      "Catatan Pelamar",
      "Catatan Tim BKK",
      "Tanggal Daftar",
    ];

    const rows = filteredApplicants.map((app) => [
      csvCell(app.trackingCode || "-"),
      csvCell(app.applicantName),
      csvCell(app.major),
      csvCell(app.batchClass || "-"),
      csvCell(`'${app.whatsapp}`),
      csvCell(app.email || "-"),
      csvCell(app.job.title),
      csvCell(app.job.companyName),
      csvCell(app.status),
      csvCell(app.cvUrl ? resolveMediaUrl(app.cvUrl) : "-"),
      csvCell(app.portfolioUrl || "-"),
      csvCell(app.coverNote || "-"),
      csvCell(app.adminNotes || "-"),
      csvCell(
        new Date(app.createdAt).toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      ),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join(
        "\r\n",
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `pelamar-bkk-smk-marhas-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(
      `Berhasil mengekspor ${filteredApplicants.length} data pelamar ke CSV/Excel.`,
    );
  };

  const openCreateJob = () => {
    setEditingJob(null);
    setTitle("");
    setCompanyName("");
    setCompanyLogo("/images/partners/toyota.svg");
    setMajor("TEKNIK_MESIN");
    setJobType("FULL_TIME");
    setLocation("Bandung, Jawa Barat");
    setCityTag("Bandung");
    setSalaryRange("Kompetitif + BPJS");
    setQuota("10 Kandidat");
    setDeadlineDate("");
    setDeadlineLabel("30 Des 2026");
    setSummary("");
    setSkillsText("Disiplin 5R, K3 Industri");
    setReqsText("Lulusan SMK Marhas\nSehat jasmani");
    setDocsText("CV & Lamaran\nFotokopi Ijazah / SKL");
    setIsUrgent(true);
    setStatus("OPEN");
    setJobModal(true);
  };

  const openEditJob = (job: BkkJobRecord) => {
    setEditingJob(job);
    setTitle(job.title);
    setCompanyName(job.companyName);
    setCompanyLogo(job.companyLogo || "");
    setMajor(job.major);
    setJobType(job.jobType);
    setLocation(job.location);
    setCityTag(job.cityTag);
    setSalaryRange(job.salaryRange);
    setQuota(job.quota);
    setDeadlineDate(job.deadline ? job.deadline.slice(0, 10) : "");
    setDeadlineLabel(job.deadlineLabel);
    setSummary(job.summary);
    setSkillsText((job.skills || []).join(", "));
    setReqsText((job.requirements || []).join("\n"));
    setDocsText((job.documents || []).join("\n"));
    setIsUrgent(job.isUrgent);
    setStatus(job.status);
    setJobModal(true);
  };

  const handleSaveJob = async (e: FormEvent) => {
    e.preventDefault();
    if (editingJob && editingJob.status === "OPEN" && status === "CLOSED") {
      const ok = await confirmAction({
        badgeText: "Tutup Lowongan BKK",
        title: `Tutup pendaftaran lowongan "${title}"?`,
        description:
          "Pelamar publik tidak dapat lagi mengirim CV ke lowongan ini setelah statusnya ditutup.",
        confirmLabel: "Ya, Tutup Lowongan",
        tone: "warning",
      });
      if (!ok) return;
    }
    setSaving(true);
    try {
      const payload = {
        title,
        companyName,
        companyLogo: companyLogo || undefined,
        major,
        jobType,
        location,
        cityTag,
        salaryRange,
        quota,
        deadline: deadlineDate
          ? new Date(`${deadlineDate}T23:59:59Z`).toISOString()
          : undefined,
        deadlineLabel,
        summary,
        skills: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: reqsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        documents: docsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        isUrgent,
        status,
      };
      if (editingJob) {
        await adminRequest(`/admin/bkk-jobs/${editingJob.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Lowongan diperbarui.");
      } else {
        await adminRequest("/admin/bkk-jobs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Lowongan baru dibuka.");
      }
      setJobModal(false);
      await loadBkk();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteJob = async (job: BkkJobRecord) => {
    const ok = await confirmAction({
      badgeText: "Hapus Lowongan",
      title: `Hapus lowongan "${job.title}"?`,
      description: `Lowongan dari ${job.companyName} beserta riwayat tampilannya di BKK akan dihapus permanen.`,
      confirmLabel: "Hapus Lowongan",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/bkk-jobs/${job.id}`, { method: "DELETE" });
      showToast("Lowongan dihapus.");
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus lowongan.");
    }
  };

  const updateApplicantStatus = async (
    app: BkkApplicantRecord,
    nextStatus: ApplicationStatus,
  ) => {
    if (nextStatus === app.status) return;
    const ok = await confirmAction({
      badgeText: "Verifikasi Status Seleksi",
      title: `Ubah status "${app.applicantName}" ke ${nextStatus}?`,
      description: `Status lamaran ${app.trackingCode ? `(${app.trackingCode}) ` : ""}pada posisi ${app.job.title} - ${app.job.companyName} akan diperbarui dari ${app.status} menjadi ${nextStatus}. Status terbaru akan terlihat oleh kandidat di halaman cek lamaran.`,
      confirmLabel: `Tetapkan ${nextStatus}`,
      tone:
        nextStatus === "REJECTED"
          ? "danger"
          : nextStatus === "ACCEPTED" || nextStatus === "INTERVIEW"
            ? "info"
            : "warning",
    });
    if (!ok) return;

    try {
      await adminRequest(`/admin/bkk-applications/${app.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      showToast(`Status kandidat diubah ke ${nextStatus}.`);
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal memperbarui status kandidat.");
    }
  };

  const openNoteModal = (app: BkkApplicantRecord) => {
    setNoteModalApp(app);
    setNoteDraft(app.adminNotes || "");
    setNoteStatusDraft(app.status);
  };

  const handleSaveApplicantNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteModalApp) return;

    const statusChanged = noteStatusDraft !== noteModalApp.status;
    if (statusChanged && IMPORTANT_APP_STATUSES.includes(noteStatusDraft)) {
      const ok = await confirmAction({
        badgeText: "Verifikasi Status Seleksi",
        title: `Konfirmasi status ${noteStatusDraft} untuk "${noteModalApp.applicantName}"`,
        description: `Anda mengubah tahap seleksi dari ${noteModalApp.status} ke ${noteStatusDraft} sekaligus menyimpan catatan seleksi. Lanjutkan?`,
        confirmLabel: "Simpan & Tetapkan Status",
        tone:
          noteStatusDraft === "REJECTED"
            ? "danger"
            : noteStatusDraft === "ACCEPTED"
              ? "info"
              : "warning",
      });
      if (!ok) return;
    }

    setSavingNote(true);
    try {
      await adminRequest(`/admin/bkk-applications/${noteModalApp.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: noteStatusDraft,
          adminNotes: noteDraft.trim(),
        }),
      });
      showToast("Catatan & status kandidat diperbarui.");
      setNoteModalApp(null);
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal menyimpan catatan seleksi.");
    } finally {
      setSavingNote(false);
    }
  };

  const deleteApplicant = async (app: BkkApplicantRecord) => {
    const ok = await confirmAction({
      badgeText: "Hapus Kandidat",
      title: `Hapus data pelamar "${app.applicantName}"?`,
      description:
        "Seluruh riwayat lamaran dan tautan CV pelamar ini akan dihapus dari daftar BKK.",
      confirmLabel: "Hapus Pelamar",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/bkk-applications/${app.id}`, {
        method: "DELETE",
      });
      showToast("Pelamar dihapus.");
      await loadBkk();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus data pelamar.");
    }
  };

  const formatWaUrl = (phone: string) => {
    const digits = phone.replace(/[^0-9]/g, "");
    const normalized = digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits;
    return `https://wa.me/${normalized}`;
  };

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Bursa Kerja Khusus"
        description="Kelola etalase 4-10 poster lowongan di bagian atas /bursa-kerja, daftar lowongan mitra, verifikasi CV PDF, dan ekspor data pelamar."
        countLabel={`${activePosterCount}/10 Poster · ${jobs.length} Lowongan · ${applicants.length} Pelamar`}
        actionLabel={
          tab === "posters"
            ? "Tambah Poster"
            : tab === "jobs"
              ? "Lowongan Baru"
              : "Export CSV / Excel"
        }
        onAction={
          tab === "posters"
            ? openCreatePoster
            : tab === "jobs"
              ? openCreateJob
              : handleExportCsv
        }
      />

      <MinimalSearchFilterBar
        tabs={[
          { key: "posters", label: `Poster Lowongan (${activePosterCount}/10)` },
          { key: "jobs", label: `Lowongan Kerja (${jobs.length})` },
          { key: "applicants", label: `Pelamar Masuk (${applicants.length})` },
        ]}
        activeTab={tab}
        onTabChange={(k) => setTab(k as "posters" | "jobs" | "applicants")}
      />

      {loading ? (
        <div className={`space-y-3 rounded-[24px] border p-5 ${card}`}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-2xl" />
          ))}
        </div>
      ) : tab === "posters" ? (
        <div className="space-y-4">
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[22px] border px-5 py-3.5 text-xs ${card}`}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600">
                <ImageIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="font-bold">
                  Etalase Poster Hero Atas (/bursa-kerja) · {activePosterCount} dari 10 slot aktif
                </p>
                <p className="text-[11px] text-slate-400">
                  Disarankan memajang 4 hingga 10 poster lowongan berasio seragam (4:5 portrait) agar tampilan grid atas rapi di desktop maupun mobile.
                </p>
              </div>
            </div>
            <Link
              href="/bursa-kerja"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/60 px-3.5 py-1.5 text-[11px] font-bold transition hover:border-slate-500"
            >
              Lihat Etalase Publik
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          {posters.length === 0 ? (
            <div
              className={`flex flex-col items-center justify-center rounded-[24px] border border-dashed py-14 text-center ${card}`}
            >
              <ImageIcon className="h-8 w-8 text-slate-400" />
              <p className="mt-2.5 text-sm font-bold">
                Belum ada poster lowongan BKK
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Klik tombol &ldquo;Tambah Poster&rdquo; untuk memajang poster lowongan di bagian atas /bursa-kerja.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {posters.map((poster) => (
                <article
                  key={poster.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-[22px] border p-3 transition ${card} ${
                    !poster.isActive ? "opacity-65" : ""
                  }`}
                >
                  <div>
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-slate-100">
                      <img
                        src={resolveMediaUrl(poster.imageUrl)}
                        alt={poster.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                        #{poster.sortOrder} · {poster.category}
                      </span>
                      <span
                        className={`absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          poster.isActive
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-700 text-slate-200"
                        }`}
                      >
                        {poster.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>

                    <div className="px-1 pt-3">
                      <p className="truncate text-[10.5px] font-bold tracking-wide text-[#007cc3] uppercase">
                        {poster.companyName}
                      </p>
                      <h3 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug">
                        {poster.title}
                      </h3>
                      {poster.caption && (
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                          {poster.caption}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    className={`mt-3 flex items-center justify-between border-t px-1 pt-2.5 ${
                      isDark ? "border-white/[0.06]" : "border-slate-100"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void togglePosterActive(poster)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        poster.isActive
                          ? "bg-amber-500/12 text-amber-600 hover:bg-amber-500/20"
                          : "bg-emerald-500/12 text-emerald-600 hover:bg-emerald-500/20"
                      }`}
                    >
                      {poster.isActive ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Sembunyikan
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          Tayangkan
                        </>
                      )}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditPoster(poster)}
                        title="Edit poster"
                        className={`cursor-pointer rounded-lg p-1.5 text-slate-400 ${
                          isDark
                            ? "hover:bg-white/8 hover:text-white"
                            : "hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deletePoster(poster)}
                        title="Hapus poster"
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : tab === "jobs" ? (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.06]" : "divide-slate-100"
            }`}
          >
            {jobs.map((job) => (
              <div
                key={job.id}
                className={`flex flex-col justify-between gap-4 px-6 py-4 transition sm:flex-row sm:items-center ${
                  isDark ? "hover:bg-white/[0.02]" : "hover:bg-slate-50/60"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {job.companyLogo && (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white p-2">
                      <img
                        src={resolveMediaUrl(job.companyLogo)}
                        alt={job.companyName}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold">
                        {job.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                          job.status === "OPEN"
                            ? "text-emerald-600"
                            : "text-slate-400"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            job.status === "OPEN"
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {job.status}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {job.companyName} · {job.location} ·{" "}
                      {job.major.replace("_", " ")}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-slate-400 tabular-nums">
                    {job._count?.applications ?? 0} pelamar · {job.quota}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/bursa-kerja/${job.slug}`}
                      target="_blank"
                      title="Lihat halaman lowongan publik"
                      className={`rounded-lg p-2 text-slate-400 ${
                        isDark
                          ? "hover:bg-white/8 hover:text-white"
                          : "hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditJob(job)}
                      className={`cursor-pointer rounded-lg p-2 text-slate-400 ${
                        isDark
                          ? "hover:bg-white/8 hover:text-white"
                          : "hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteJob(job)}
                      className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Applicant Filters & Export Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[22px] border p-4 ${card}`}
          >
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <input
                type="search"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="Cari nama, kode MRH-BKK, WA..."
                className={`h-9 w-full rounded-full border px-4 text-xs outline-none sm:w-60 ${
                  isDark
                    ? "border-white/10 bg-white/[0.04] text-white"
                    : "border-slate-200 bg-slate-50 text-[#111315]"
                }`}
              />

              <AdminSelect
                value={appJobFilter}
                onChange={setAppJobFilter}
                pill
                size="sm"
                searchable
                className="w-full sm:w-64"
                ariaLabel="Filter lowongan"
                options={[
                  { value: "ALL", label: "Semua Lowongan" },
                  ...jobs.map((j) => ({
                    value: j.id,
                    label: `${j.companyName} - ${j.title}`,
                  })),
                ]}
              />

              <AdminSelect
                value={appStatusFilter}
                onChange={setAppStatusFilter}
                pill
                size="sm"
                className="w-full sm:w-52"
                ariaLabel="Filter status pelamar"
                options={[
                  { value: "ALL", label: "Semua Status" },
                  ...APP_STATUS_OPTIONS,
                ]}
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#d8f664] px-4 text-xs font-bold text-[#111315] transition hover:bg-[#ccf04b]"
            >
              <Download className="h-3.5 w-3.5" />
              Export {filteredApplicants.length} Kandidat (.csv)
            </button>
          </div>

          <div className={`overflow-hidden rounded-[24px] border ${card}`}>
            {filteredApplicants.length === 0 ? (
              <p className="p-10 text-center text-xs text-slate-400">
                Belum ada pelamar yang cocok dengan filter.
              </p>
            ) : (
              <div
                className={`divide-y ${
                  isDark ? "divide-white/[0.06]" : "divide-slate-100"
                }`}
              >
                {filteredApplicants.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 px-6 py-4 lg:flex-row lg:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {app.trackingCode && (
                          <span className="rounded-full bg-[#111315] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#d8f664]">
                            {app.trackingCode}
                          </span>
                        )}
                        <h3 className="text-sm font-semibold">
                          {app.applicantName}
                        </h3>
                        <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[11px] font-medium">
                          {app.major}
                        </span>
                        {app.batchClass && (
                          <span className="text-xs text-slate-400">
                            {app.batchClass}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {app.job.title} - {app.job.companyName}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] text-slate-400">
                        <span>WA: {app.whatsapp}</span>
                        {app.email && <span>{app.email}</span>}
                        {app.cvUrl && (
                          <a
                            href={resolveMediaUrl(app.cvUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 font-semibold text-rose-600 hover:bg-rose-500/20"
                          >
                            <FileText className="h-3 w-3" />
                            Lihat CV PDF
                          </a>
                        )}
                        {app.portfolioUrl && (
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                          >
                            Portofolio
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      {app.adminNotes && (
                        <p className="mt-1 rounded-lg bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-700">
                          <span className="font-semibold">Catatan BKK: </span>
                          {app.adminNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <AdminSelect
                        value={app.status}
                        onChange={(next) =>
                          void updateApplicantStatus(
                            app,
                            next as ApplicationStatus,
                          )
                        }
                        pill
                        size="sm"
                        align="right"
                        className="w-48"
                        ariaLabel={`Ubah status ${app.applicantName}`}
                        options={APP_STATUS_OPTIONS}
                      />

                      <button
                        type="button"
                        onClick={() => openNoteModal(app)}
                        title="Tulis catatan seleksi (tampil di halaman Cek Status Lamaran)"
                        className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-3 text-xs font-semibold transition ${
                          isDark
                            ? "border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <StickyNote className="h-3.5 w-3.5" />
                        Catatan
                      </button>

                      <a
                        href={formatWaUrl(app.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WA
                      </a>

                      <button
                        type="button"
                        onClick={() => void deleteApplicant(app)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Applicant Notes & Status Modal */}
      <AdminModal
        open={Boolean(noteModalApp)}
        onClose={() => setNoteModalApp(null)}
        confirmClose={
          Boolean(noteModalApp) &&
          (noteDraft !== (noteModalApp?.adminNotes || "") ||
            noteStatusDraft !== noteModalApp?.status)
        }
        title={`Catatan Seleksi · ${noteModalApp?.applicantName || ""}`}
        subtitle="Catatan ini dapat dilihat langsung oleh alumni saat mengecek status lamaran menggunakan kode pelacakan."
      >
        <form
          onSubmit={(e) => void handleSaveApplicantNote(e)}
          className="space-y-4"
        >
          {noteModalApp?.coverNote && (
            <div className="rounded-xl bg-slate-500/10 p-3 text-xs">
              <span className="font-semibold">Catatan Pelamar: </span>
              {noteModalApp.coverNote}
            </div>
          )}

          <div>
            <label className={label}>Tahap Status Seleksi</label>
            <AdminSelect
              value={noteStatusDraft}
              onChange={(next) =>
                setNoteStatusDraft(next as ApplicationStatus)
              }
              ariaLabel="Tahap Status Seleksi"
              options={APP_STATUS_OPTIONS}
            />
          </div>

          <div>
            <label className={label}>Catatan Resmi Tim BKK untuk Kandidat</label>
            <textarea
              rows={4}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Contoh: Jadwal psikotes & wawancara HRD hari Kamis pukul 09.00 WIB di Aula Utama SMK Marhas. Harap membawa CV cetak & KTP."
              className={input}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNoteModalApp(null)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingNote}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white"
            >
              {savingNote ? "Menyimpan..." : "Simpan Catatan"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Job Create/Edit Modal */}
      <AdminModal
        open={jobModal}
        onClose={() => setJobModal(false)}
        confirmClose={Boolean(title.trim() || companyName.trim() || summary.trim())}
        title={editingJob ? "Edit Lowongan BKK" : "Buka Lowongan Baru"}
      >
        <form onSubmit={(e) => void handleSaveJob(e)} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Posisi</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Perusahaan</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={label}>Jurusan</label>
              <AdminSelect
                value={major}
                onChange={(next) => setMajor(next as JobMajor)}
                ariaLabel="Jurusan"
                options={[
                  { value: "SEMUA", label: "Semua Jurusan" },
                  { value: "PPLG", label: "PPLG" },
                  { value: "TEKNIK_MESIN", label: "Teknik Mesin" },
                ]}
              />
            </div>
            <div>
              <label className={label}>Tipe</label>
              <AdminSelect
                value={jobType}
                onChange={(next) => setJobType(next as JobType)}
                ariaLabel="Tipe Lowongan"
                options={[
                  { value: "FULL_TIME", label: "Full-Time" },
                  { value: "MAGANG_PKL", label: "Magang / PKL" },
                ]}
              />
            </div>
            <div>
              <label className={label}>Status</label>
              <AdminSelect
                value={status}
                onChange={(next) => setStatus(next as JobStatus)}
                ariaLabel="Status Lowongan"
                options={[
                  { value: "OPEN", label: "OPEN - Dibuka", tone: "success" },
                  { value: "CLOSED", label: "CLOSED - Ditutup", tone: "danger" },
                  { value: "DRAFT", label: "DRAFT - Konsep", tone: "warning" },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Lokasi</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Kota Filter</label>
              <input
                type="text"
                required
                value={cityTag}
                onChange={(e) => setCityTag(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Kompensasi</label>
              <input
                type="text"
                required
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Kuota</label>
              <input
                type="text"
                required
                value={quota}
                onChange={(e) => setQuota(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Label Batas Waktu</label>
              <input
                type="text"
                required
                value={deadlineLabel}
                onChange={(e) => setDeadlineLabel(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Tanggal Tutup Otomatis (Opsional)</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <ImageUploadField
            label="Logo Perusahaan"
            value={companyLogo}
            onChange={setCompanyLogo}
            folder="partners"
          />

          <div>
            <label className={label}>Ringkasan</label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={input}
            />
          </div>

          <div>
            <label className={label}>Keahlian (pisahkan koma)</label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className={input}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Kualifikasi (1 per baris)</label>
              <textarea
                rows={2}
                value={reqsText}
                onChange={(e) => setReqsText(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Dokumen (1 per baris)</label>
              <textarea
                rows={2}
                value={docsText}
                onChange={(e) => setDocsText(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isUrgent}
              onChange={(e) => setIsUrgent(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0e1726]"
            />
            <span>Tandai sebagai lowongan mendesak</span>
          </label>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setJobModal(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* BKK Poster Create / Edit Modal */}
      <AdminModal
        open={posterModal}
        onClose={() => setPosterModal(false)}
        confirmClose={Boolean(pTitle.trim() || pCompany.trim() || pCaption.trim())}
        title={
          editingPoster
            ? "Edit Poster Lowongan BKK"
            : "Tambah Poster Lowongan BKK"
        }
        subtitle="Dipajang pada grid etalase bagian atas halaman /bursa-kerja (maks. 10 poster aktif)"
      >
        <form onSubmit={(e) => void handleSavePoster(e)} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Judul Poster Lowongan</label>
              <input
                type="text"
                required
                minLength={3}
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder="Contoh: Lowongan Staff Administrasi"
                className={input}
              />
            </div>
            <div>
              <label className={label}>Nama Perusahaan / Mitra</label>
              <input
                type="text"
                required
                minLength={2}
                value={pCompany}
                onChange={(e) => setPCompany(e.target.value)}
                placeholder="Contoh: PT Ingoude Indonesia"
                className={input}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Kategori Poster</label>
              <AdminSelect
                value={pCategory}
                onChange={(val) => setPCategory(val as BkkPosterCategory)}
                ariaLabel="Kategori Poster BKK"
                options={POSTER_CATEGORY_OPTIONS}
              />
            </div>
            <div>
              <label className={label}>Urutan Tampil (kecil = paling awal)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={pSortOrder}
                onChange={(e) => setPSortOrder(Number(e.target.value) || 0)}
                className={input}
              />
            </div>
          </div>

          <ImageUploadField
            label="Gambar Poster Lowongan (Rasio 4:5 Portrait Disarankan)"
            value={pImageUrl}
            onChange={setPImageUrl}
            folder="bkk"
          />

          <div>
            <label className={label}>Keterangan / Ringkasan Kualifikasi</label>
            <textarea
              rows={3}
              value={pCaption}
              onChange={(e) => setPCaption(e.target.value)}
              placeholder="Tuliskan posisi yang dibuka, kualifikasi utama, atau batas pengiriman lamaran..."
              className={input}
            />
          </div>

          <div>
            <label className={label}>Tautan Tujuan (Opsional)</label>
            <input
              type="text"
              value={pLinkUrl}
              onChange={(e) => setPLinkUrl(e.target.value)}
              placeholder="#lowongan atau https://..."
              className={input}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={pIsActive}
              onChange={(e) => setPIsActive(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0e1726]"
            />
            <span>
              Tampilkan aktif di etalase atas /bursa-kerja ({activePosterCount}/10 slot terpakai)
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setPosterModal(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingPoster}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e293b] disabled:opacity-50"
            >
              {savingPoster ? "Menyimpan..." : "Simpan Poster"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
