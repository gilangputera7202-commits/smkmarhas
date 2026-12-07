"use client";

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderOpen,
  Grid2X2,
  HardDrive,
  Link2,
  List,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import MediaEmbedPlayer, {
  getPlatformBadgeMeta,
  type MediaEmbedPlatform,
} from "@/components/MediaEmbedPlayer";
import { EMBED_TARGET_PAGE_OPTIONS } from "@/components/ReusableEmbedShowcase";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect from "@/components/admin/AdminSelect";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/lib/admin-context";
import { resolveMediaUrl } from "@/lib/api";

interface MediaUploadPolicy {
  allowVideoUpload: boolean;
  maxVideoSizeMb: number;
  maxImageSizeMb: number;
  maxDocSizeMb: number;
  allowExternalEmbeds: boolean;
}

interface AdminMediaEmbedRecord {
  id: string;
  title: string;
  platform: MediaEmbedPlatform;
  sourceUrl: string;
  caption: string | null;
  thumbnailUrl: string | null;
  targetPages: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  _count?: { newsArticles: number };
}

interface DriveMediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  url: string;
  folder: string;
  createdAt: string;
  uploadedBy?: {
    fullName: string;
    email: string;
  } | null;
}

interface DriveLibraryResponse {
  items: DriveMediaItem[];
  total: number;
  hasMore: boolean;
  summary: {
    totalFiles: number;
    totalBytes: number;
    folders: string[];
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const FOLDER_DESTINATIONS = [
  { value: "general", label: "Umum (general)" },
  { value: "news", label: "Berita (news)" },
  { value: "announcements", label: "Pengumuman (announcements)" },
  { value: "achievements", label: "Prestasi (achievements)" },
  { value: "bkk", label: "Bursa Kerja (bkk)" },
  { value: "gallery", label: "Galeri Sekolah (gallery)" },
  { value: "teachers", label: "Guru & Staf (teachers)" },
];

export default function AdminPustakaPage() {
  const {
    adminRequest,
    showToast,
    showErrorToast,
    confirmAction,
    user,
  } = useAdmin();
  const { isDark, card, subtleCard, input, label } = useMinimalAdminTheme();

  const [section, setSection] = useState<"drive" | "embeds">("drive");
  const [policy, setPolicy] = useState<MediaUploadPolicy | null>(null);

  const [items, setItems] = useState<DriveMediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [summary, setSummary] = useState({
    totalFiles: 0,
    totalBytes: 0,
    folders: [] as string[],
  });

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "pdf" | "video">("all");
  const [folderFilter, setFolderFilter] = useState("ALL");
  const [uploadFolder, setUploadFolder] = useState("general");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<DriveMediaItem | null>(null);

  // Reusable Embeds CRUD State
  const [embeds, setEmbeds] = useState<AdminMediaEmbedRecord[]>([]);
  const [loadingEmbeds, setLoadingEmbeds] = useState(false);
  const [embedSearch, setEmbedSearch] = useState("");
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [editingEmbed, setEditingEmbed] = useState<AdminMediaEmbedRecord | null>(null);
  const [previewEmbed, setPreviewEmbed] = useState<AdminMediaEmbedRecord | null>(null);
  const [savingEmbed, setSavingEmbed] = useState(false);
  const [embTitle, setEmbTitle] = useState("");
  const [embSource, setEmbSource] = useState("");
  const [embCaption, setEmbCaption] = useState("");
  const [embPages, setEmbPages] = useState<string[]>(["berita", "galeri"]);
  const [embSortOrder, setEmbSortOrder] = useState(0);
  const [embIsActive, setEmbIsActive] = useState(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const canDelete =
    user?.role === "SUPER_ADMIN" || user?.role === "HUMAS_EDITOR";
  const canDeleteEmbed =
    user?.role === "SUPER_ADMIN" ||
    user?.role === "HUMAS_EDITOR" ||
    user?.role === "BKK_OFFICER";

  const fetchPolicyAndEmbeds = useCallback(async () => {
    setLoadingEmbeds(true);
    try {
      const [pol, embRows] = await Promise.all([
        adminRequest<MediaUploadPolicy>("/admin/media/policy").catch(() => null),
        adminRequest<AdminMediaEmbedRecord[]>("/admin/embeds").catch(() => []),
      ]);
      if (pol) setPolicy(pol);
      setEmbeds(embRows);
    } finally {
      setLoadingEmbeds(false);
    }
  }, [adminRequest]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void fetchPolicyAndEmbeds();
    });
    return () => window.cancelAnimationFrame(id);
  }, [fetchPolicyAndEmbeds]);

  const fetchLibrary = useCallback(
    async (opts?: { append?: boolean; offset?: number }) => {
      const append = opts?.append ?? false;
      const offset = opts?.offset ?? 0;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("q", search.trim());
        if (folderFilter !== "ALL") params.set("folder", folderFilter);
        if (typeFilter !== "all") params.set("type", typeFilter);
        params.set("skip", String(offset));
        params.set("take", "24");

        const res = await adminRequest<DriveLibraryResponse>(
          `/admin/media/library?${params.toString()}`,
        );
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setHasMore(res.hasMore);
        setSummary(res.summary);
      } catch (err) {
        showErrorToast(err, "Gagal memuat daftar berkas Pustaka Media.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [adminRequest, folderFilter, search, showErrorToast, typeFilter],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchLibrary({ append: false, offset: 0 });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchLibrary]);

  // Smooth lazy-load on scroll using IntersectionObserver
  useEffect(() => {
    if (!hasMore || loadingMore || loading) return;
    const node = sentinelRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchLibrary({ append: true, offset: items.length });
        }
      },
      { rootMargin: "200px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [hasMore, loadingMore, loading, items.length, fetchLibrary]);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", uploadFolder);
        await adminRequest("/admin/media/upload", {
          method: "POST",
          body: fd,
          isFormData: true,
        });
        successCount++;
      }
      showToast(
        successCount === 1
          ? "Berkas berhasil diunggah ke Pustaka Media."
          : `${successCount} berkas berhasil diunggah ke Pustaka Media.`,
      );
      await fetchLibrary({ append: false, offset: 0 });
    } catch (err) {
      showErrorToast(err, "Gagal mengunggah berkas ke Pustaka Media.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCopyUrl = async (item: DriveMediaItem) => {
    const url = resolveMediaUrl(item.url);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      showToast("Tautan berkas disalin ke clipboard.");
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === item.id ? null : curr));
      }, 2200);
    } catch {
      showToast("Gagal menyalin tautan secara otomatis.", "error");
    }
  };

  const handleDelete = async (item: DriveMediaItem) => {
    const ok = await confirmAction({
      badgeText: "Hapus Aset Drive",
      title: `Hapus "${item.originalName}" secara permanen?`,
      description:
        "Berkas fisik akan dihapus dari penyimpanan server. Pastikan tautan berkas ini tidak sedang dipakai pada artikel atau pengumuman aktif.",
      confirmLabel: "Hapus Permanen",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/media/${item.id}`, { method: "DELETE" });
      showToast("Berkas berhasil dihapus dari Pustaka Media.");
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (previewItem?.id === item.id) setPreviewItem(null);
    } catch (err) {
      showErrorToast(err, "Gagal menghapus berkas media.");
    }
  };

  const openCreateEmbed = () => {
    setEditingEmbed(null);
    setEmbTitle("");
    setEmbSource("");
    setEmbCaption("");
    setEmbPages(["berita", "galeri"]);
    setEmbSortOrder(embeds.length + 1);
    setEmbIsActive(true);
    setEmbedModalOpen(true);
  };

  const openEditEmbed = (emb: AdminMediaEmbedRecord) => {
    setEditingEmbed(emb);
    setEmbTitle(emb.title);
    setEmbSource(emb.sourceUrl);
    setEmbCaption(emb.caption || "");
    setEmbPages(
      Array.isArray(emb.targetPages) && emb.targetPages.length > 0
        ? emb.targetPages
        : ["berita"],
    );
    setEmbSortOrder(emb.sortOrder);
    setEmbIsActive(emb.isActive);
    setEmbedModalOpen(true);
  };

  const toggleEmbedPage = (pageKey: string) => {
    setEmbPages((prev) =>
      prev.includes(pageKey)
        ? prev.filter((k) => k !== pageKey)
        : [...prev, pageKey],
    );
  };

  const handleSaveEmbed = async (e: FormEvent) => {
    e.preventDefault();
    if (embPages.length === 0) {
      showToast("Pilih minimal 1 halaman tujuan penayangan embed.", "error");
      return;
    }
    setSavingEmbed(true);
    try {
      const payload = {
        title: embTitle.trim(),
        sourceUrl: embSource.trim(),
        caption: embCaption.trim() || undefined,
        targetPages: embPages,
        sortOrder: Number(embSortOrder) || 0,
        isActive: embIsActive,
      };
      if (editingEmbed) {
        await adminRequest(`/admin/embeds/${editingEmbed.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Embed reusable diperbarui.");
      } else {
        await adminRequest("/admin/embeds", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Embed berhasil disimpan ke Pustaka dan siap dipakai ulang.");
      }
      setEmbedModalOpen(false);
      await fetchPolicyAndEmbeds();
    } catch (err) {
      showErrorToast(err, "Gagal menyimpan embed ke Pustaka.");
    } finally {
      setSavingEmbed(false);
    }
  };

  const handleToggleEmbedActive = async (emb: AdminMediaEmbedRecord) => {
    const nextActive = !emb.isActive;
    const ok = await confirmAction({
      badgeText: nextActive ? "Aktifkan Embed" : "Nonaktifkan Embed",
      title: nextActive
        ? `Aktifkan embed "${emb.title}" di seluruh halaman target?`
        : `Nonaktifkan embed "${emb.title}" sementara?`,
      description: nextActive
        ? "Embed ini akan tampil kembali di halaman publik yang ditautkan."
        : "Embed disembunyikan dari halaman publik namun tetap tersimpan di Pustaka untuk dipakai ulang nanti.",
      confirmLabel: nextActive ? "Aktifkan" : "Nonaktifkan",
      tone: nextActive ? "info" : "warning",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/embeds/${emb.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextActive }),
      });
      showToast(nextActive ? "Embed diaktifkan." : "Embed dinonaktifkan.");
      await fetchPolicyAndEmbeds();
    } catch (err) {
      showErrorToast(err, "Gagal mengubah status embed.");
    }
  };

  const handleDeleteEmbed = async (emb: AdminMediaEmbedRecord) => {
    const ok = await confirmAction({
      badgeText: "Hapus Pustaka Embed",
      title: `Hapus embed "${emb.title}"?`,
      description:
        "Embed akan dihapus dari seluruh halaman tujuan. Artikel berita yang menautkannya tetap aman (tautan embed akan dilepas).",
      confirmLabel: "Hapus Embed",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/embeds/${emb.id}`, { method: "DELETE" });
      showToast("Embed dihapus dari Pustaka.");
      await fetchPolicyAndEmbeds();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus embed.");
    }
  };

  const filteredEmbeds = useMemo(() => {
    const q = embedSearch.trim().toLowerCase();
    if (!q) return embeds;
    return embeds.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.caption || "").toLowerCase().includes(q) ||
        e.sourceUrl.toLowerCase().includes(q) ||
        e.platform.toLowerCase().includes(q),
    );
  }, [embeds, embedSearch]);

  const folderOptions = useMemo(
    () => [
      { value: "ALL", label: "Semua Folder" },
      ...Array.from(
        new Set([...FOLDER_DESTINATIONS.map((f) => f.value), ...summary.folders]),
      ).map((folderName) => ({
        value: folderName,
        label: `Folder: ${folderName}`,
      })),
    ],
    [summary.folders],
  );

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Pustaka Media & Embed Reusable"
        description="Penyimpanan terpusat gambar WebP, PDF, video MP4/WebM (sesuai pengaman Pengaturan), serta Pustaka Embed sosial lintas halaman."
        countLabel={`${summary.totalFiles} Berkas · ${embeds.length} Embed`}
        actionLabel={
          section === "embeds"
            ? "Tambah Embed Reusable"
            : uploading
              ? "Mengunggah..."
              : "Unggah Berkas"
        }
        onAction={
          section === "embeds"
            ? openCreateEmbed
            : () => fileInputRef.current?.click()
        }
      />

      {/* Top Workspace Switch: Media Drive vs Reusable Embed Library */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className={`inline-flex rounded-full border p-1 ${
            isDark
              ? "border-white/10 bg-white/[0.03]"
              : "border-slate-200 bg-white"
          }`}
        >
          <button
            type="button"
            onClick={() => setSection("drive")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              section === "drive"
                ? "bg-[#111315] text-white"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" />
            Berkas Media ({summary.totalFiles})
          </button>
          <button
            type="button"
            onClick={() => setSection("embeds")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              section === "embeds"
                ? "bg-[#111315] text-white"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            Pustaka Embed Reusable ({embeds.length})
          </button>
        </div>

        {policy && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                policy.allowVideoUpload
                  ? "bg-emerald-500/12 text-emerald-600"
                  : "bg-amber-500/15 text-amber-600"
              }`}
            >
              {policy.allowVideoUpload ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Upload Video Aktif (Maks. {policy.maxVideoSizeMb} MB)
                </>
              ) : (
                <>
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Upload Video Dimatikan (Pengaturan)
                </>
              )}
            </span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={
          policy?.allowVideoUpload !== false
            ? "image/png,image/jpeg,image/webp,application/pdf,video/mp4,video/webm"
            : "image/png,image/jpeg,image/webp,application/pdf"
        }
        onChange={(e) => void handleUploadFiles(e.target.files)}
        className="hidden"
      />

      {section === "embeds" ? (
        <div className="space-y-4">
          <MinimalSearchFilterBar
            search={embedSearch}
            onSearchChange={setEmbedSearch}
            searchPlaceholder="Cari judul embed, caption, atau tautan Instagram/YouTube..."
            rightExtra={
              <button
                type="button"
                onClick={openCreateEmbed}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-4 py-2 text-xs font-bold text-white hover:bg-[#252930]"
              >
                <Plus className="h-3.5 w-3.5 text-[#d8f664]" />
                Simpan Embed Baru
              </button>
            }
          />

          {loadingEmbeds ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`rounded-[22px] border p-4 ${card}`}>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="mt-2 h-14 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredEmbeds.length === 0 ? (
            <div
              className={`flex flex-col items-center justify-center rounded-[26px] border border-dashed py-16 text-center ${subtleCard}`}
            >
              <Link2 className="h-9 w-9 text-slate-400" />
              <p className="mt-3 text-sm font-bold">
                Belum ada item di Pustaka Embed
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Tempel tautan atau kode blockquote Instagram Reels, YouTube, TikTok, atau video unggahan agar dapat dipakai ulang (re-use) di Berita maupun halaman publik lainnya.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredEmbeds.map((emb) => {
                const badge = getPlatformBadgeMeta(emb.platform);
                const BadgeIcon = badge.icon;
                const pages = Array.isArray(emb.targetPages)
                  ? emb.targetPages
                  : [];
                return (
                  <article
                    key={emb.id}
                    className={`flex flex-col justify-between rounded-[22px] border p-4 transition ${card} ${
                      !emb.isActive ? "opacity-65" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${badge.badgeClass}`}
                        >
                          <BadgeIcon className="h-3 w-3" />
                          {badge.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            emb.isActive
                              ? "bg-emerald-500/12 text-emerald-600"
                              : "bg-slate-500/15 text-slate-400"
                          }`}
                        >
                          {emb.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>

                      <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug">
                        {emb.title}
                      </h3>

                      {emb.caption && (
                        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-400">
                          {emb.caption}
                        </p>
                      )}

                      <p className="mt-2 truncate font-mono text-[10.5px] text-sky-600 dark:text-sky-400">
                        {emb.sourceUrl}
                      </p>

                      {/* Target Pages Badges */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pages.map((p) => (
                          <span
                            key={p}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              isDark
                                ? "bg-white/[0.06] text-slate-300"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            /{p === "home" ? "" : p}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`mt-4 flex items-center justify-between gap-2 border-t pt-3 ${
                        isDark ? "border-white/[0.06]" : "border-slate-100"
                      }`}
                    >
                      <span className="text-[11px] text-slate-400">
                        Dipakai di {emb._count?.newsArticles ?? 0} berita · #{emb.sortOrder}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewEmbed(emb)}
                          title="Pratinjau embed"
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-sky-500/10 hover:text-sky-500"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleEmbedActive(emb)}
                          title={emb.isActive ? "Nonaktifkan" : "Aktifkan"}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-amber-500/10 hover:text-amber-500"
                        >
                          {emb.isActive ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditEmbed(emb)}
                          title="Edit embed & halaman tujuan"
                          className={`cursor-pointer rounded-lg p-1.5 text-slate-400 ${
                            isDark
                              ? "hover:bg-white/8 hover:text-white"
                              : "hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {canDeleteEmbed && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteEmbed(emb)}
                            title="Hapus embed"
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Drive Storage Overview + Drag & Drop Uploader */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleUploadFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col justify-between gap-4 rounded-[26px] border-2 border-dashed p-5 transition lg:col-span-8 sm:flex-row sm:items-center ${
            dragActive
              ? "border-[#0f6e47] bg-[#0f6e47]/10"
              : isDark
                ? "border-white/15 bg-white/[0.02]"
                : "border-slate-300 bg-white/75"
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#d8f664] text-[#111315]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold">
                Seret &amp; lepas gambar, dokumen PDF{policy?.allowVideoUpload !== false ? ", atau video MP4/WebM" : ""} di sini
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Gambar otomatis dikonversi ke WebP (maks. {policy?.maxImageSizeMb ?? 5} MB), PDF maks. {policy?.maxDocSizeMb ?? 10} MB{policy?.allowVideoUpload !== false ? `, Video MP4/WebM maks. ${policy?.maxVideoSizeMb ?? 25} MB` : " (Unggah video dinonaktifkan di Pengaturan)"}.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <AdminSelect
              value={uploadFolder}
              onChange={setUploadFolder}
              size="sm"
              pill
              className="w-48"
              ariaLabel="Folder tujuan unggahan"
              options={FOLDER_DESTINATIONS}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-bold text-white transition hover:bg-[#252930] disabled:opacity-60"
            >
              <UploadCloud className="h-3.5 w-3.5 text-[#d8f664]" />
              {uploading ? "Mengunggah..." : "Pilih Berkas"}
            </button>
          </div>
        </div>

        <div
          className={`flex flex-col justify-between rounded-[26px] border p-5 lg:col-span-4 ${card}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f6e47]/12 text-[#0f6e47]">
                <HardDrive className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold">Kapasitas Pustaka</p>
                <p className="text-[11px] text-slate-400">
                  {summary.folders.length} folder aktif
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void fetchLibrary({ append: false, offset: 0 })}
              title="Muat ulang pustaka"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
                isDark
                  ? "border-white/10 text-slate-300 hover:bg-white/10"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="font-[family-name:var(--font-bricolage)] text-2xl font-bold">
              {formatBytes(summary.totalBytes)}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {summary.totalFiles} berkas tersimpan
            </span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar + View Switch */}
      <MinimalSearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama file atau folder..."
        tabs={[
          { key: "all", label: "Semua Berkas" },
          { key: "image", label: "Gambar" },
          { key: "pdf", label: "Dokumen PDF" },
          { key: "video", label: "Video (MP4/WebM)" },
        ]}
        activeTab={typeFilter}
        onTabChange={(k) =>
          setTypeFilter(k as "all" | "image" | "pdf" | "video")
        }
        rightExtra={
          <div className="flex items-center gap-2">
            <AdminSelect
              value={folderFilter}
              onChange={setFolderFilter}
              pill
              size="sm"
              className="w-44"
              ariaLabel="Filter folder media"
              options={folderOptions}
            />
            <div
              className={`flex items-center rounded-full border p-0.5 ${
                isDark
                  ? "border-white/10 bg-white/[0.04]"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Tampilan Grid"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition ${
                  viewMode === "grid"
                    ? "bg-[#111315] text-white"
                    : "text-slate-400"
                }`}
              >
                <Grid2X2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title="Tampilan Daftar"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition ${
                  viewMode === "list"
                    ? "bg-[#111315] text-white"
                    : "text-slate-400"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        }
      />

      {/* Media Content (Grid or List + Skeletons + Lazy Load) */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className={`rounded-2xl border p-2.5 ${card}`}>
              <Skeleton className="aspect-[16/11] w-full rounded-xl" />
              <div className="mt-2.5 space-y-1.5">
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-[26px] border border-dashed py-16 text-center ${subtleCard}`}
        >
          <FolderOpen className="h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-bold">
            Belum ada berkas media pada filter ini
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Unggah gambar atau dokumen PDF baru agar bisa dipakai ulang kapan saja.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((item) => {
            const isPdf = item.mimeType === "application/pdf";
            const isVideo = item.mimeType.startsWith("video/");
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition hover:border-[#0f6e47]/50 ${card}`}
              >
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="relative aspect-[16/11] w-full cursor-pointer overflow-hidden bg-slate-100 text-left"
                >
                  {isPdf ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-rose-50/70 text-rose-600">
                      <FileText className="h-8 w-8" />
                      <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold">
                        PDF
                      </span>
                    </div>
                  ) : isVideo ? (
                    <div className="relative flex h-full w-full items-center justify-center bg-slate-950 text-white">
                      <video
                        src={resolveMediaUrl(item.url)}
                        preload="metadata"
                        muted
                        className="h-full w-full object-cover opacity-80"
                      />
                      <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white">
                        <Film className="h-4 w-4 text-[#d8f664]" />
                      </span>
                    </div>
                  ) : (
                    <img
                      src={resolveMediaUrl(item.url)}
                      alt={item.originalName}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    {item.folder}
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <p
                      title={item.originalName}
                      className="truncate text-xs font-bold"
                    >
                      {item.originalName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {formatBytes(item.sizeBytes)}
                      {item.width && item.height
                        ? ` · ${item.width}x${item.height}`
                        : ""}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1 border-t border-slate-100 pt-2 dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => void handleCopyUrl(item)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0f6e47]/10 px-2.5 py-1 text-[10px] font-bold text-[#0f6e47] transition hover:bg-[#0f6e47] hover:text-white"
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {isCopied ? "Disalin" : "Salin URL"}
                    </button>

                    <div className="flex items-center gap-1">
                      <a
                        href={resolveMediaUrl(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Buka di tab baru"
                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-500/10 hover:text-slate-700 dark:hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          title="Hapus permanen"
                          className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <table className="w-full text-left text-xs">
            <thead
              className={`border-b ${
                isDark
                  ? "border-white/[0.06] text-slate-400"
                  : "border-slate-100 text-slate-500"
              }`}
            >
              <tr>
                <th className="px-5 py-3.5 font-semibold">Berkas</th>
                <th className="px-4 py-3.5 font-semibold">Folder</th>
                <th className="px-4 py-3.5 font-semibold">Ukuran</th>
                <th className="px-4 py-3.5 font-semibold">Diunggah</th>
                <th className="px-5 py-3.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y ${
                isDark ? "divide-white/[0.06]" : "divide-slate-100"
              }`}
            >
              {items.map((item) => {
                const isPdf = item.mimeType === "application/pdf";
                const isVideo = item.mimeType.startsWith("video/");
                return (
                  <tr key={item.id} className="hover:bg-slate-500/[0.03]">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="flex cursor-pointer items-center gap-3 text-left font-semibold hover:text-[#0f6e47]"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                          {isPdf ? (
                            <FileText className="h-4 w-4 text-rose-500" />
                          ) : isVideo ? (
                            <Film className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <img
                              src={resolveMediaUrl(item.url)}
                              alt={item.originalName}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </span>
                        <span className="max-w-xs truncate">
                          {item.originalName}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-medium">
                        {item.folder}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-500">
                      {formatBytes(item.sizeBytes)}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyUrl(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0f6e47]/10 px-2.5 py-1 text-[11px] font-bold text-[#0f6e47] hover:bg-[#0f6e47] hover:text-white"
                        >
                          <Copy className="h-3 w-3" />
                          Salin URL
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Lazy-load intersection sentinel */}
      <div ref={sentinelRef} className="flex items-center justify-center py-2">
        {loadingMore && (
          <p className="text-xs font-medium text-slate-400">
            Memuat berkas berikutnya ({items.length}/{total})...
          </p>
        )}
        {!loading && hasMore && !loadingMore && (
          <button
            type="button"
            onClick={() =>
              void fetchLibrary({ append: true, offset: items.length })
            }
            className="cursor-pointer rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold hover:bg-slate-100"
          >
            Muat lebih banyak ({items.length}/{total})
          </button>
        )}
      </div>
        </>
      )}

      {/* Preview & Info Modal */}
      <AdminModal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.originalName || "Pratinjau Berkas"}
        subtitle={`Folder ${previewItem?.folder || "general"} · ${previewItem ? formatBytes(previewItem.sizeBytes) : ""}`}
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex max-h-80 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/70 p-2 dark:border-white/10 dark:bg-black/30">
              {previewItem.mimeType === "application/pdf" ? (
                <div className="flex flex-col items-center gap-2 py-10 text-rose-600">
                  <FileText className="h-12 w-12" />
                  <p className="text-xs font-bold">{previewItem.originalName}</p>
                </div>
              ) : previewItem.mimeType.startsWith("video/") ? (
                <video
                  src={resolveMediaUrl(previewItem.url)}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-72 w-full rounded-xl bg-black"
                />
              ) : (
                <img
                  src={resolveMediaUrl(previewItem.url)}
                  alt={previewItem.originalName}
                  className="max-h-72 w-auto rounded-xl object-contain"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className={`rounded-2xl border p-3 ${subtleCard}`}>
                <p className="text-[11px] text-slate-400">Tipe &amp; Dimensi</p>
                <p className="mt-0.5 font-semibold">
                  {previewItem.mimeType}
                  {previewItem.width && previewItem.height
                    ? ` (${previewItem.width} x ${previewItem.height})`
                    : ""}
                </p>
              </div>
              <div className={`rounded-2xl border p-3 ${subtleCard}`}>
                <p className="text-[11px] text-slate-400">Diunggah Oleh</p>
                <p className="mt-0.5 truncate font-semibold">
                  {previewItem.uploadedBy?.fullName || "Admin Portal"}
                </p>
              </div>
            </div>

            <div className={`rounded-2xl border p-3 ${subtleCard}`}>
              <p className="text-[11px] text-slate-400">URL Publik Berkas</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate font-mono text-[11px]">
                  {resolveMediaUrl(previewItem.url)}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(previewItem)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#111315] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#252930]"
                >
                  <Copy className="h-3 w-3 text-[#d8f664]" />
                  Salin
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={resolveMediaUrl(previewItem.url)}
                target="_blank"
                rel="noopener noreferrer"
                download={previewItem.originalName}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6e47] px-4 py-2 text-xs font-bold text-white hover:bg-[#094e32]"
              >
                <Download className="h-3.5 w-3.5" />
                Buka / Unduh Berkas
              </a>

              {canDelete && (
                <button
                  type="button"
                  onClick={() => void handleDelete(previewItem)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Permanen
                </button>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      {/* Reusable Embed Create / Edit Modal */}
      <AdminModal
        open={embedModalOpen}
        onClose={() => setEmbedModalOpen(false)}
        confirmClose={Boolean(embTitle.trim() || embSource.trim() || embCaption.trim())}
        title={
          editingEmbed
            ? "Edit Pustaka Embed Reusable"
            : "Tambah ke Pustaka Embed Reusable"
        }
        subtitle="Simpan 1 kali, lalu tampilkan di banyak halaman atau pilih ulang di editor Berita"
      >
        <form onSubmit={(e) => void handleSaveEmbed(e)} className="space-y-3.5">
          <div>
            <label className={label}>Judul Konten Embed</label>
            <input
              type="text"
              required
              minLength={3}
              value={embTitle}
              onChange={(e) => setEmbTitle(e.target.value)}
              placeholder="Contoh: SPMB SMK MARHAS Margahayu TA 2026/2027"
              className={input}
            />
          </div>

          <div>
            <label className={label}>
              Tautan URL atau Kode Blockquote Instagram / YouTube / TikTok / Video (/uploads/...)
            </label>
            <textarea
              rows={3}
              required
              value={embSource}
              onChange={(e) => setEmbSource(e.target.value)}
              placeholder='Tempel URL (https://www.instagram.com/reel/...) atau tempel seluruh <blockquote class="instagram-media">...</blockquote>'
              className={input}
            />
          </div>

          <div>
            <label className={label}>Caption / Deskripsi Singkat</label>
            <textarea
              rows={3}
              value={embCaption}
              onChange={(e) => setEmbCaption(e.target.value)}
              placeholder="Ringkasan informasi konten untuk ditampilkan bersama embed..."
              className={input}
            />
          </div>

          <div>
            <label className={label}>
              Halaman Publik Tujuan (Pilih satu atau lebih untuk Re-use)
            </label>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {EMBED_TARGET_PAGE_OPTIONS.map((opt) => {
                const checked = embPages.includes(opt.key);
                return (
                  <label
                    key={opt.key}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      checked
                        ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : isDark
                          ? "border-white/10 bg-white/[0.02] text-slate-300"
                          : "border-slate-200 bg-slate-50/70 text-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEmbedPage(opt.key)}
                      className="h-3.5 w-3.5 rounded accent-[#0f6e47]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Urutan Prioritas</label>
              <input
                type="number"
                min={0}
                max={100}
                value={embSortOrder}
                onChange={(e) => setEmbSortOrder(Number(e.target.value) || 0)}
                className={input}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={embIsActive}
                  onChange={(e) => setEmbIsActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0e1726]"
                />
                <span>Tayangkan aktif di halaman tujuan</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setEmbedModalOpen(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingEmbed}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e293b] disabled:opacity-50"
            >
              {savingEmbed ? "Menyimpan..." : "Simpan ke Pustaka Embed"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Live Embed Player Preview Modal */}
      <AdminModal
        open={Boolean(previewEmbed)}
        onClose={() => setPreviewEmbed(null)}
        title={previewEmbed?.title || "Pratinjau Embed"}
        subtitle={previewEmbed?.sourceUrl || ""}
      >
        {previewEmbed && (
          <div className="space-y-3">
            <MediaEmbedPlayer
              sourceUrl={previewEmbed.sourceUrl}
              title={previewEmbed.title}
              caption={previewEmbed.caption}
              compact
              deferIframe={false}
            />
          </div>
        )}
      </AdminModal>
    </div>
  );
}
