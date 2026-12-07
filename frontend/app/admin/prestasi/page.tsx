"use client";

import { ExternalLink, Pencil, Star, Trash2 } from "lucide-react";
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

type AchievementLevel =
  | "KABUPATEN"
  | "PROVINSI"
  | "NASIONAL"
  | "INTERNASIONAL";

interface ProgramOption {
  id: string;
  slug: string;
  shortName: string;
  code: string;
}

interface AchievementRecord {
  id: string;
  slug: string;
  title: string;
  rankTitle: string;
  level: AchievementLevel;
  year: number;
  competitionName: string;
  organizer: string;
  studentNames: string;
  programId: string | null;
  program?: ProgramOption | null;
  category: string;
  description: string;
  imageUrl: string | null;
  certificateUrl?: string | null;
  isFeatured: boolean;
}

const LEVELS: AchievementLevel[] = [
  "KABUPATEN",
  "PROVINSI",
  "NASIONAL",
  "INTERNASIONAL",
];

export default function AdminAchievementsPage() {
  const { adminRequest, showToast, showErrorToast, confirmAction } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [items, setItems] = useState<AchievementRecord[]>([]);
  const [programs, setPrograms] = useState<ProgramOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AchievementRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [rankTitle, setRankTitle] = useState("Juara 1 · Medali Emas");
  const [level, setLevel] = useState<AchievementLevel>("PROVINSI");
  const [year, setYear] = useState(2026);
  const [competitionName, setCompetitionName] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [studentNames, setStudentNames] = useState("");
  const [programId, setProgramId] = useState("");
  const [category, setCategory] = useState("Teknologi & PPLG");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/samples/prestasi-lks-ai-nasional-2026.webp");
  const [certificateUrl, setCertificateUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [achData, progData] = await Promise.all([
        adminRequest<AchievementRecord[]>("/admin/achievements"),
        adminRequest<ProgramOption[]>("/admin/programs"),
      ]);
      setItems(achData);
      setPrograms(progData);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data prestasi.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, showToast]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadData();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setRankTitle("Juara 1 · Medali Emas");
    setLevel("PROVINSI");
    setYear(new Date().getFullYear());
    setCompetitionName("");
    setOrganizer("");
    setStudentNames("");
    setProgramId(programs[0]?.id || "");
    setCategory("Teknologi & PPLG");
    setDescription("");
    setImageUrl("/images/samples/prestasi-lks-ai-nasional-2026.webp");
    setCertificateUrl("");
    setIsFeatured(true);
    setModalOpen(true);
  };

  const openEdit = (item: AchievementRecord) => {
    setEditing(item);
    setTitle(item.title);
    setRankTitle(item.rankTitle);
    setLevel(item.level);
    setYear(item.year);
    setCompetitionName(item.competitionName);
    setOrganizer(item.organizer);
    setStudentNames(item.studentNames);
    setProgramId(item.programId || "");
    setCategory(item.category);
    setDescription(item.description);
    setImageUrl(item.imageUrl || "");
    setCertificateUrl(item.certificateUrl || "");
    setIsFeatured(item.isFeatured);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        rankTitle,
        level,
        year: Number(year),
        competitionName,
        organizer,
        studentNames,
        programId: programId || undefined,
        category,
        description,
        imageUrl: imageUrl || undefined,
        certificateUrl: certificateUrl || undefined,
        isFeatured,
        status: "PUBLISHED",
      };

      if (editing) {
        await adminRequest(`/admin/achievements/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Data prestasi diperbarui.");
      } else {
        await adminRequest("/admin/achievements", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Prestasi baru ditambahkan.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AchievementRecord) => {
    const ok = await confirmAction({
      badgeText: "Konfirmasi Hapus",
      title: `Hapus prestasi "${item.title}"?`,
      description: "Data prestasi siswa ini akan dihapus permanen dari portal.",
      confirmLabel: "Hapus Prestasi",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/achievements/${item.id}`, {
        method: "DELETE",
      });
      showToast("Prestasi dihapus.");
      await loadData();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus prestasi.");
    }
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (levelFilter !== "ALL" && item.level !== levelFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.studentNames.toLowerCase().includes(q) ||
          item.competitionName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, levelFilter, search]);

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Prestasi Siswa"
        description="Rekam jejak juara tingkat Kabupaten hingga Internasional."
        countLabel={`${items.length} Capaian`}
        actionLabel="Tambah Prestasi"
        onAction={openCreate}
      />

      <MinimalSearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari juara, siswa, lomba..."
        tabs={[
          { key: "ALL", label: "Semua" },
          ...LEVELS.map((l) => ({
            key: l,
            label: l.charAt(0) + l.slice(1).toLowerCase(),
          })),
        ]}
        activeTab={levelFilter}
        onTabChange={setLevelFilter}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="p-6 text-xs text-slate-400">Memuat prestasi...</p>
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col justify-between overflow-hidden rounded-[24px] border p-3.5 transition ${card}`}
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                  {item.imageUrl && (
                    <img
                      src={resolveMediaUrl(item.imageUrl)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                    {item.level} · {item.year}
                  </span>
                  {item.isFeatured && (
                    <span className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#d4f866] text-[#131418]">
                      <Star className="h-3 w-3 fill-current" />
                    </span>
                  )}
                </div>

                <div className="px-1.5 pt-3.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                    <span>{item.program?.shortName || item.category}</span>
                    <span className="font-semibold text-emerald-600">
                      {item.rankTitle}
                    </span>
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-sm leading-snug font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                    {item.studentNames}
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 flex items-center justify-between border-t px-1.5 pt-3 ${
                  isDark ? "border-white/[0.06]" : "border-slate-100"
                }`}
              >
                <span className="truncate text-[11px] text-slate-400">
                  {item.competitionName}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <Link
                    href={`/prestasi/${item.slug}`}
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
        confirmClose={Boolean(title.trim() || rankTitle.trim() || description.trim())}
        title={editing ? "Edit Prestasi" : "Prestasi Baru"}
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Peringkat / Gelar</label>
              <input
                type="text"
                required
                value={rankTitle}
                onChange={(e) => setRankTitle(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Tingkat</label>
              <AdminSelect
                value={level}
                onChange={(next) => setLevel(next as AchievementLevel)}
                ariaLabel="Tingkat Prestasi"
                options={LEVELS.map((l) => ({ value: l, label: l }))}
              />
            </div>
          </div>

          <div>
            <label className={label}>Judul Karya / Bidang Lomba</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={input}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Nama Kompetisi</label>
              <input
                type="text"
                required
                value={competitionName}
                onChange={(e) => setCompetitionName(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Penyelenggara</label>
              <input
                type="text"
                required
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={label}>Tahun</label>
              <input
                type="number"
                required
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Jurusan</label>
              <AdminSelect
                value={programId}
                onChange={setProgramId}
                ariaLabel="Jurusan"
                options={[
                  { value: "", label: "Umum / Ekskul" },
                  ...programs.map((p) => ({ value: p.id, label: p.shortName })),
                ]}
              />
            </div>
            <div>
              <label className={label}>Kategori</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={input}
              />
            </div>
          </div>

          <div>
            <label className={label}>Nama Siswa / Tim</label>
            <input
              type="text"
              required
              value={studentNames}
              onChange={(e) => setStudentNames(e.target.value)}
              className={input}
            />
          </div>

          <RichContentEditor
            label="Deskripsi & Dokumentasi Lengkap Prestasi (Bisa Sisipkan Banyak Foto)"
            value={description}
            onChange={setDescription}
            rows={6}
            folder="achievements"
            required
          />

          <ImageUploadField
            label="Foto Dokumentasi"
            value={imageUrl}
            onChange={setImageUrl}
            folder="achievements"
          />

          <DocumentUploadField
            label="Piagam / Sertifikat PDF (Opsional)"
            value={certificateUrl}
            onChange={setCertificateUrl}
            folder="certificates"
          />

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0e1726]"
            />
            <span>Tampilkan di Sorotan Beranda</span>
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
