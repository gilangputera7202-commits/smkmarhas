"use client";

import { ExternalLink, FileText, Pencil, Pin, Trash2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect from "@/components/admin/AdminSelect";
import DocumentUploadField from "@/components/admin/DocumentUploadField";
import ImageUploadField from "@/components/admin/ImageUploadField";
import RichContentEditor from "@/components/admin/RichContentEditor";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

type AnnouncementCategory = "SPMB" | "AKADEMIK" | "BKK" | "PRESTASI" | "UMUM";
type AnnouncementPriority = "NORMAL" | "IMPORTANT" | "URGENT";
type PublishStatus = "PUBLISHED" | "DRAFT" | "ARCHIVED";

interface AnnouncementItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  isPinned: boolean;
  imageUrl?: string | null;
  attachmentUrl: string | null;
  attachmentLabel: string | null;
  expiresAt?: string | null;
  status: PublishStatus;
  publishedAt: string;
}

const CATEGORIES: AnnouncementCategory[] = [
  "SPMB",
  "AKADEMIK",
  "BKK",
  "PRESTASI",
  "UMUM",
];

export default function AdminAnnouncementsPage() {
  const { adminRequest, showToast, showErrorToast, confirmAction } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<AnnouncementCategory>("SPMB");
  const [priority, setPriority] = useState<AnnouncementPriority>("NORMAL");
  const [isPinned, setIsPinned] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentLabel, setAttachmentLabel] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [status, setStatus] = useState<PublishStatus>("PUBLISHED");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminRequest<AnnouncementItem[]>(
        "/admin/announcements",
      );
      setItems(data);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pengumuman.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, showToast]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void fetchItems();
    });
    return () => window.cancelAnimationFrame(id);
  }, [fetchItems]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSummary("");
    setContent("");
    setCategory("SPMB");
    setPriority("IMPORTANT");
    setIsPinned(true);
    setImageUrl("");
    setAttachmentUrl("");
    setAttachmentLabel("");
    setExpiresAt("");
    setStatus("PUBLISHED");
    setModalOpen(true);
  };

  const openEdit = (item: AnnouncementItem) => {
    setEditing(item);
    setTitle(item.title);
    setSummary(item.summary);
    setContent(item.content);
    setCategory(item.category);
    setPriority(item.priority);
    setIsPinned(item.isPinned);
    setImageUrl(item.imageUrl || "");
    setAttachmentUrl(item.attachmentUrl || "");
    setAttachmentLabel(item.attachmentLabel || "");
    setExpiresAt(item.expiresAt ? item.expiresAt.slice(0, 10) : "");
    setStatus(item.status);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (editing && editing.status === "PUBLISHED" && status === "ARCHIVED") {
      const ok = await confirmAction({
        badgeText: "Arsipkan Pengumuman",
        title: `Arsipkan pengumuman "${title}"?`,
        description:
          "Pengumuman ini tidak akan tampil lagi di halaman publik hingga statusnya diubah kembali ke PUBLISHED.",
        confirmLabel: "Ya, Arsipkan",
        tone: "warning",
      });
      if (!ok) return;
    }
    setSaving(true);
    try {
      const payload = {
        title,
        summary,
        content,
        category,
        priority,
        isPinned,
        imageUrl: imageUrl || undefined,
        attachmentUrl: attachmentUrl || undefined,
        attachmentLabel: attachmentLabel || undefined,
        expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59Z`).toISOString() : undefined,
        status,
      };
      if (editing) {
        await adminRequest(`/admin/announcements/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Pengumuman diperbarui.");
      } else {
        await adminRequest("/admin/announcements", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Pengumuman diterbitkan.");
      }
      setModalOpen(false);
      await fetchItems();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (item: AnnouncementItem) => {
    const nextPinned = !item.isPinned;
    const ok = await confirmAction({
      badgeText: nextPinned ? "Sematkan Edaran" : "Lepas Sematan",
      title: nextPinned
        ? `Sematkan "${item.title}" ke bagian atas?`
        : `Lepas sematan "${item.title}" dari bagian atas?`,
      description: nextPinned
        ? "Pengumuman ini akan diprioritaskan tampil di bagian atas daftar pengumuman resmi."
        : "Pengumuman akan kembali mengikuti urutan tanggal terbit normal.",
      confirmLabel: nextPinned ? "Ya, Sematkan" : "Lepas Sematan",
      tone: nextPinned ? "info" : "warning",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/announcements/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPinned: nextPinned }),
      });
      showToast(nextPinned ? "Disematkan di Beranda." : "Sematan dilepas.");
      await fetchItems();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengubah sematan.",
        "error",
      );
    }
  };

  const handleDelete = async (item: AnnouncementItem) => {
    const ok = await confirmAction({
      badgeText: "Konfirmasi Hapus",
      title: `Hapus pengumuman "${item.title}"?`,
      description: "Pengumuman resmi ini akan dihapus dari portal sekolah.",
      confirmLabel: "Hapus Pengumuman",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/announcements/${item.id}`, {
        method: "DELETE",
      });
      showToast("Pengumuman dihapus.");
      await fetchItems();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus pengumuman.");
    }
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (catFilter !== "ALL" && item.category !== catFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, catFilter, search]);

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Pengumuman Resmi"
        description="Edaran akademik, jadwal SPMB, dan pengumuman prioritas sekolah."
        countLabel={`${items.length} Edaran`}
        actionLabel="Pengumuman Baru"
        onAction={openCreate}
      />

      <MinimalSearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari judul pengumuman..."
        tabs={[
          { key: "ALL", label: "Semua" },
          ...CATEGORIES.map((c) => ({ key: c, label: c })),
        ]}
        activeTab={catFilter}
        onTabChange={setCatFilter}
      />

      {/* Clean Minimalist Hairline Table Card */}
      <div className={`overflow-hidden rounded-[24px] border ${card}`}>
        {loading ? (
          <p className="p-8 text-center text-xs text-slate-400">
            Memuat data pengumuman...
          </p>
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-xs text-slate-400">
            Tidak ada pengumuman yang sesuai filter.
          </p>
        ) : (
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.06]" : "divide-slate-100"
            }`}
          >
            {filtered.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-4 px-6 py-4 transition sm:flex-row sm:items-center ${
                  isDark ? "hover:bg-white/[0.02]" : "hover:bg-slate-50/60"
                }`}
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  {item.imageUrl && (
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={resolveMediaUrl(item.imageUrl)}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isDark
                          ? "bg-white/8 text-slate-300"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.category}
                    </span>
                    {item.priority === "URGENT" && (
                      <span className="rounded-full bg-rose-500/12 px-2.5 py-0.5 text-[11px] font-medium text-rose-600">
                        Penting
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                        item.status === "PUBLISHED"
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.status === "PUBLISHED"
                            ? "bg-emerald-500"
                            : "bg-slate-400"
                        }`}
                      />
                      {item.status}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      ·{" "}
                      {new Date(item.publishedAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="line-clamp-1 text-xs text-slate-400">
                    {item.summary}
                  </p>

                  {item.attachmentUrl && (
                    <a
                      href={resolveMediaUrl(item.attachmentUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 pt-0.5 text-xs font-medium text-blue-600 hover:underline"
                    >
                      <FileText className="h-3 w-3" />
                      {item.attachmentLabel || "Lihat Lampiran"}
                    </a>
                  )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void togglePin(item)}
                    title={item.isPinned ? "Lepas Sematan" : "Sematkan ke Beranda"}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      item.isPinned
                        ? "bg-[#d4f866] text-[#131418]"
                        : isDark
                          ? "bg-white/6 text-slate-400 hover:text-white"
                          : "bg-slate-100 text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Pin className="h-3 w-3" />
                    <span>{item.isPinned ? "Pinned" : "Pin"}</span>
                  </button>

                  <Link
                    href={`/pengumuman/${item.slug}`}
                    target="_blank"
                    title="Lihat di website publik"
                    className={`rounded-lg p-2 text-slate-400 transition ${
                      isDark
                        ? "hover:bg-white/8 hover:text-white"
                        : "hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="Edit"
                    className={`cursor-pointer rounded-lg p-2 text-slate-400 transition ${
                      isDark
                        ? "hover:bg-white/8 hover:text-white"
                        : "hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    aria-label="Hapus"
                    className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        confirmClose={Boolean(title.trim() || summary.trim() || content.trim())}
        title={editing ? "Edit Pengumuman" : "Pengumuman Baru"}
        subtitle="Tampil otomatis di halaman Pengumuman dan Beranda"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3.5">
          <div>
            <label className={label}>Judul Pengumuman</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Jadwal Verifikasi Berkas SPMB"
              className={input}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={label}>Kategori</label>
              <AdminSelect
                value={category}
                onChange={(next) => setCategory(next as AnnouncementCategory)}
                ariaLabel="Kategori Pengumuman"
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
            <div>
              <label className={label}>Prioritas</label>
              <AdminSelect
                value={priority}
                onChange={(next) => setPriority(next as AnnouncementPriority)}
                ariaLabel="Prioritas Pengumuman"
                options={[
                  { value: "NORMAL", label: "Normal", tone: "neutral" },
                  { value: "IMPORTANT", label: "Penting", tone: "warning" },
                  { value: "URGENT", label: "Mendesak", tone: "danger" },
                ]}
              />
            </div>
            <div>
              <label className={label}>Status</label>
              <AdminSelect
                value={status}
                onChange={(next) => setStatus(next as PublishStatus)}
                ariaLabel="Status Pengumuman"
                options={[
                  { value: "PUBLISHED", label: "Published - Tayang", tone: "success" },
                  { value: "DRAFT", label: "Draft - Konsep", tone: "warning" },
                  { value: "ARCHIVED", label: "Archived - Arsip", tone: "neutral" },
                ]}
              />
            </div>
          </div>

          <div>
            <label className={label}>Ringkasan Singkat</label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={input}
            />
          </div>

          <RichContentEditor
            label="Isi Lengkap Edaran"
            value={content}
            onChange={setContent}
            rows={6}
            required
          />

          <ImageUploadField
            label="Gambar Sampul Pengumuman (Opsional)"
            value={imageUrl}
            onChange={setImageUrl}
            folder="announcements"
          />

          <DocumentUploadField
            label="Lampiran Dokumen PDF / Tautan (Opsional)"
            value={attachmentUrl}
            onChange={setAttachmentUrl}
            folder="announcements"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Label Tombol Lampiran</label>
              <input
                type="text"
                value={attachmentLabel}
                onChange={(e) => setAttachmentLabel(e.target.value)}
                placeholder="Unduh Edaran PDF"
                className={input}
              />
            </div>

            <div>
              <label className={label}>Berakhir Otomatis (Opsional)</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0e1726]"
            />
            <span>Sematkan di pita atas Beranda</span>
          </label>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e293b] disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
