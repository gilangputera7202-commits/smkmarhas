"use client";

import { Award, ExternalLink, Eye, Film, Link2, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect from "@/components/admin/AdminSelect";
import ImageUploadField from "@/components/admin/ImageUploadField";
import RichContentEditor from "@/components/admin/RichContentEditor";
import VideoUploadField from "@/components/admin/VideoUploadField";
import { Skeleton } from "@/components/ui/skeleton";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

interface ReusableEmbedOption {
  id: string;
  title: string;
  platform: "INSTAGRAM" | "YOUTUBE" | "TIKTOK" | "VIDEO_UPLOAD";
  sourceUrl: string;
  isActive: boolean;
}

interface NewsRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  authorName: string;
  authorRole: string;
  readTime: string;
  isFeatured: boolean;
  viewsCount: number;
  videoUrl?: string | null;
  embedUrl?: string | null;
  embedId?: string | null;
  mediaEmbed?: ReusableEmbedOption | null;
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED";
  publishedAt: string;
}

const NEWS_CATEGORIES = [
  "Prestasi",
  "Teknologi & PPLG",
  "Otomotif & Mesin",
  "Kegiatan",
  "Karier & BKK",
];

export default function AdminNewsPage() {
  const { adminRequest, showToast, showErrorToast, confirmAction, user } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [items, setItems] = useState<NewsRecord[]>([]);
  const [embedLibrary, setEmbedLibrary] = useState<ReusableEmbedOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NewsRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(NEWS_CATEGORIES[0]);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/hero-marhas-bg.webp");
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("Redaksi Sekolah");
  const [readTime, setReadTime] = useState("4 mnt baca");
  const [videoUrl, setVideoUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [embedId, setEmbedId] = useState("");
  const [saveEmbedToLibrary, setSaveEmbedToLibrary] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<"PUBLISHED" | "DRAFT" | "ARCHIVED">(
    "PUBLISHED",
  );

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const [data, embeds] = await Promise.all([
        adminRequest<NewsRecord[]>("/admin/news"),
        adminRequest<ReusableEmbedOption[]>("/admin/embeds").catch(() => []),
      ]);
      setItems(data);
      setEmbedLibrary(embeds);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat berita.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, showToast]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadNews();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadNews]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setCategory(NEWS_CATEGORIES[0]);
    setExcerpt("");
    setContent("");
    setImageUrl("/images/hero-marhas-bg.webp");
    setAuthorName(user?.fullName || "Humas SMK Marhas");
    setAuthorRole("Redaksi Utama");
    setReadTime("4 mnt baca");
    setVideoUrl("");
    setEmbedUrl("");
    setEmbedId("");
    setSaveEmbedToLibrary(false);
    setIsFeatured(true);
    setStatus("PUBLISHED");
    setModalOpen(true);
  };

  const openEdit = (item: NewsRecord) => {
    setEditing(item);
    setTitle(item.title);
    setCategory(item.category);
    setExcerpt(item.excerpt);
    setContent(item.content);
    setImageUrl(item.imageUrl);
    setAuthorName(item.authorName);
    setAuthorRole(item.authorRole);
    setReadTime(item.readTime);
    setVideoUrl(item.videoUrl || "");
    setEmbedUrl(item.embedUrl || "");
    setEmbedId(item.embedId || "");
    setSaveEmbedToLibrary(false);
    setIsFeatured(item.isFeatured);
    setStatus(item.status);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (editing && editing.status === "PUBLISHED" && status === "ARCHIVED") {
      const ok = await confirmAction({
        badgeText: "Arsipkan Artikel",
        title: `Arsipkan artikel "${title}"?`,
        description:
          "Artikel yang diarsipkan akan disembunyikan dari daftar berita publik.",
        confirmLabel: "Ya, Arsipkan",
        tone: "warning",
      });
      if (!ok) return;
    }
    setSaving(true);
    try {
      let resolvedEmbedId = embedId.trim();
      let resolvedEmbedUrl = embedUrl.trim();

      if (!resolvedEmbedId && resolvedEmbedUrl && saveEmbedToLibrary) {
        const createdEmbed = await adminRequest<{ id: string }>(
          "/admin/embeds",
          {
            method: "POST",
            body: JSON.stringify({
              title: title.trim() || "Embed Berita Sekolah",
              sourceUrl: resolvedEmbedUrl,
              caption: excerpt.trim() || undefined,
              targetPages: ["berita", "galeri"],
              isActive: true,
            }),
          },
        );
        resolvedEmbedId = createdEmbed.id;
        resolvedEmbedUrl = "";
      }

      const payload = {
        title,
        category,
        excerpt,
        content,
        imageUrl,
        authorName,
        authorRole,
        readTime,
        videoUrl: videoUrl.trim(),
        embedUrl: resolvedEmbedUrl,
        embedId: resolvedEmbedId,
        isFeatured,
        status,
      };
      if (editing) {
        await adminRequest(`/admin/news/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Artikel diperbarui.");
      } else {
        await adminRequest("/admin/news", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Artikel diterbitkan.");
      }
      setModalOpen(false);
      await loadNews();
    } catch (err) {
      showErrorToast(err, "Gagal menyimpan berita.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: NewsRecord) => {
    const ok = await confirmAction({
      badgeText: "Konfirmasi Hapus",
      title: `Hapus artikel "${item.title}"?`,
      description: "Artikel berita ini akan dihapus permanen dari portal.",
      confirmLabel: "Hapus Artikel",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/news/${item.id}`, { method: "DELETE" });
      showToast("Artikel dihapus.");
      await loadNews();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus artikel.");
    }
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (catFilter !== "ALL" && item.category !== catFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.excerpt.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, catFilter, search]);

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Berita & Artikel"
        description="Liputan kegiatan sekolah, prestasi, dan informasi hubungan industri."
        countLabel={`${items.length} Artikel`}
        actionLabel="Tulis Berita"
        onAction={openCreate}
      />

      <MinimalSearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari judul artikel..."
        tabs={[
          { key: "ALL", label: "Semua" },
          ...NEWS_CATEGORIES.map((c) => ({ key: c, label: c })),
        ]}
        activeTab={catFilter}
        onTabChange={setCatFilter}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className={`rounded-[24px] border p-3.5 ${card}`}>
              <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
              <div className="space-y-2 px-1.5 pt-3.5">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col justify-between overflow-hidden rounded-[24px] border p-3.5 transition ${card}`}
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={resolveMediaUrl(item.imageUrl)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                    {item.category}
                  </span>
                  {item.isFeatured && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#d4f866] px-2 py-0.5 text-[10px] font-bold text-[#131418]">
                      <Award className="h-2.5 w-2.5" />
                      Utama
                    </span>
                  )}
                  {(item.videoUrl || item.embedUrl || item.embedId) && (
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {item.videoUrl ? (
                        <Film className="h-2.5 w-2.5 text-emerald-400" />
                      ) : (
                        <Link2 className="h-2.5 w-2.5 text-sky-400" />
                      )}
                      {item.videoUrl && (item.embedUrl || item.embedId)
                        ? "Video + Embed"
                        : item.videoUrl
                          ? "Video"
                          : "Embed"}
                    </span>
                  )}
                </div>

                <div className="px-1.5 pt-3.5">
                  <h3 className="line-clamp-2 text-sm leading-snug font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {item.excerpt}
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 flex items-center justify-between border-t px-1.5 pt-3 ${
                  isDark ? "border-white/[0.06]" : "border-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Eye className="h-3 w-3" />
                    {item.viewsCount}
                  </span>
                  <span>·</span>
                  <span className="truncate">{item.authorName}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Link
                    href={`/berita/${item.slug}`}
                    target="_blank"
                    title="Lihat halaman publik"
                    className={`rounded-lg p-1.5 text-slate-400 transition ${
                      isDark
                        ? "hover:bg-white/8 hover:text-white"
                        : "hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className={`cursor-pointer rounded-lg p-1.5 text-slate-400 transition ${
                      isDark
                        ? "hover:bg-white/8 hover:text-white"
                        : "hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        confirmClose={Boolean(title.trim() || excerpt.trim() || content.trim())}
        title={editing ? "Edit Artikel" : "Tulis Artikel Baru"}
        subtitle="Pisahkan paragraf dengan baris kosong"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3.5">
          <div>
            <label className={label}>Judul Artikel</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={input}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={label}>Kategori</label>
              <AdminSelect
                value={category}
                onChange={setCategory}
                ariaLabel="Kategori Berita"
                options={NEWS_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
            <div>
              <label className={label}>Waktu Baca</label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Status</label>
              <AdminSelect
                value={status}
                onChange={(next) =>
                  setStatus(next as "PUBLISHED" | "DRAFT" | "ARCHIVED")
                }
                ariaLabel="Status Artikel"
                options={[
                  { value: "PUBLISHED", label: "Published - Tayang", tone: "success" },
                  { value: "DRAFT", label: "Draft - Konsep", tone: "warning" },
                  { value: "ARCHIVED", label: "Archived - Arsip", tone: "neutral" },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Penulis</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Jabatan Redaksi</label>
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <ImageUploadField
            label="Foto Sampul"
            value={imageUrl}
            onChange={setImageUrl}
            folder="news"
          />

          <div>
            <label className={label}>Ringkasan (Excerpt)</label>
            <textarea
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className={input}
            />
          </div>

          <RichContentEditor
            label="Isi Artikel / Deskripsi Lengkap (Wajib · Bisa Sisipkan Foto di Tengah Artikel)"
            value={content}
            onChange={setContent}
            rows={8}
            folder="news"
            required
          />

          <div
            className={`space-y-3.5 rounded-2xl border p-4 ${
              isDark
                ? "border-white/10 bg-white/[0.02]"
                : "border-slate-200 bg-slate-50/60"
            }`}
          >
            <div>
              <p className="text-xs font-bold">
                Video &amp; Embed Media Sosial (Opsional &amp; Reusable)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Pilih embed yang sudah pernah disimpan di Pustaka Embed agar bisa dipakai ulang lintas halaman, atau unggah video MP4/WebM langsung.
              </p>
            </div>

            <div>
              <label className={label}>
                Pilih dari Pustaka Embed (Re-use)
              </label>
              <AdminSelect
                value={embedId}
                onChange={setEmbedId}
                searchable
                ariaLabel="Pilih Embed Reusable"
                options={[
                  { value: "", label: "Tidak menggunakan embed dari pustaka" },
                  ...embedLibrary.map((emb) => ({
                    value: emb.id,
                    label: `[${emb.platform}] ${emb.title}`,
                  })),
                ]}
              />
            </div>

            {!embedId && (
              <div className="space-y-2">
                <label className={label}>
                  Atau Tempel URL Instagram / YouTube / TikTok / Kode Blockquote Instagram
                </label>
                <textarea
                  rows={2}
                  value={embedUrl}
                  onChange={(e) => setEmbedUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/... atau tempel seluruh <blockquote> Instagram di sini"
                  className={input}
                />
                {embedUrl.trim().length > 0 && (
                  <label className="flex cursor-pointer items-center gap-2 text-[11px] font-medium">
                    <input
                      type="checkbox"
                      checked={saveEmbedToLibrary}
                      onChange={(e) => setSaveEmbedToLibrary(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[#0e1726]"
                    />
                    <span>
                      Simpan juga ke Pustaka Embed agar dapat dipakai ulang (re-use) di halaman lain
                    </span>
                  </label>
                )}
              </div>
            )}

            <VideoUploadField
              label="Video Unggahan Artikel (MP4 / WebM)"
              value={videoUrl}
              onChange={setVideoUrl}
              folder="news-videos"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0e1726]"
            />
            <span>Tampilkan pada slider Headline Berita</span>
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
              {saving ? "Menyimpan..." : "Terbitkan"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
