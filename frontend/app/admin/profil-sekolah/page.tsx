"use client";

import { Pencil, Trash2 } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect from "@/components/admin/AdminSelect";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

type ProfileTab = "teachers" | "facilities" | "extracurriculars" | "galleries";

interface TeacherItem {
  id: string;
  slug: string | null;
  fullName: string;
  nipNuptk: string | null;
  roleTitle: string;
  unit: string;
  bio: string | null;
  education: string | null;
  expertise: string | null;
  experience: string | null;
  email: string | null;
  photoUrl: string | null;
  isFeatured: boolean;
  isLeadership: boolean;
  orgTier: number;
  reportsToId: string | null;
  sortOrder: number;
  reportsTo?: {
    id: string;
    fullName: string;
    roleTitle: string;
  } | null;
}

interface FacilityItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  specs: string[];
  capacity: string;
  imageUrl: string;
  showOnHome: boolean;
}

interface EkskulItem {
  id: string;
  title: string;
  category: string;
  schedule: string;
  coachName: string | null;
  description: string;
  achievementsNote: string | null;
  imageUrl: string;
}

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string | null;
  imageUrl: string;
  eventDate: string | null;
}

export default function AdminSchoolProfilePage() {
  const { adminRequest, showToast, showErrorToast, confirmAction } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [tab, setTab] = useState<ProfileTab>("teachers");
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [ekskuls, setEkskuls] = useState<EkskulItem[]>([]);
  const [galleries, setGalleries] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [fTitle, setFTitle] = useState("");
  const [fSub, setFSub] = useState("");
  const [fCategory, setFCategory] = useState("");
  const [fExtra1, setFExtra1] = useState("");
  const [fExtra2, setFExtra2] = useState("");
  const [fDesc, setFDesc] = useState("");
  const [fImage, setFImage] = useState("");
  const [fFlag, setFFlag] = useState(true);
  const [fTeacherFeatured, setFTeacherFeatured] = useState(false);
  const [fTeacherTier, setFTeacherTier] = useState(4);
  const [fTeacherReportsTo, setFTeacherReportsTo] = useState("");
  const [fTeacherEducation, setFTeacherEducation] = useState("");
  const [fTeacherExpertise, setFTeacherExpertise] = useState("");
  const [fTeacherExperience, setFTeacherExperience] = useState("");
  const [fTeacherEmail, setFTeacherEmail] = useState("");
  const [fTeacherSortOrder, setFTeacherSortOrder] = useState(0);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, f, e, g] = await Promise.all([
        adminRequest<TeacherItem[]>("/admin/teachers"),
        adminRequest<FacilityItem[]>("/admin/facilities"),
        adminRequest<EkskulItem[]>("/admin/extracurriculars"),
        adminRequest<GalleryItem[]>("/admin/galleries"),
      ]);
      setTeachers(t);
      setFacilities(f);
      setEkskuls(e);
      setGalleries(g);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, showToast]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadAll();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadAll]);

  const openCreate = () => {
    setEditId(null);
    if (tab === "teachers") {
      setFTitle("");
      setFSub("Guru Produktif");
      setFCategory("Program Keahlian PPLG");
      setFExtra1("");
      setFDesc("");
      setFImage("");
      setFFlag(false);
      setFTeacherFeatured(false);
      setFTeacherTier(4);
      setFTeacherReportsTo("");
      setFTeacherEducation("");
      setFTeacherExpertise("");
      setFTeacherExperience("");
      setFTeacherEmail("");
      setFTeacherSortOrder(teachers.length + 1);
    } else if (tab === "facilities") {
      setFTitle("");
      setFSub("Standar Industri Modern");
      setFCategory("Lab PPLG & IT");
      setFExtra1("32 Siswa / Sesi");
      setFExtra2("Unit Praktik Lengkap\nStandar K3 Penuh");
      setFDesc("");
      setFImage("/images/fasilitas-coding.webp");
      setFFlag(true);
    } else if (tab === "extracurriculars") {
      setFTitle("");
      setFCategory("Teknologi & Sains");
      setFSub("Setiap Rabu & Jumat");
      setFExtra1("");
      setFExtra2("");
      setFDesc("");
      setFImage("/images/fasilitas-kampus.webp");
    } else {
      setFTitle("");
      setFCategory("Kampus");
      setFSub("November 2026");
      setFDesc("");
      setFImage("/images/hero-marhas-bg.webp");
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (tab === "teachers") {
        await adminRequest(
          editId ? `/admin/teachers/${editId}` : "/admin/teachers",
          {
            method: editId ? "PATCH" : "POST",
            body: JSON.stringify({
              fullName: fTitle,
              roleTitle: fSub,
              unit: fCategory,
              nipNuptk: fExtra1 || undefined,
              bio: fDesc || undefined,
              education: fTeacherEducation || undefined,
              expertise: fTeacherExpertise || undefined,
              experience: fTeacherExperience || undefined,
              email: fTeacherEmail || undefined,
              photoUrl: fImage || undefined,
              isFeatured: fTeacherFeatured,
              isLeadership: fFlag,
              orgTier: Number(fTeacherTier) || 4,
              reportsToId: fTeacherReportsTo || "",
              sortOrder: Number(fTeacherSortOrder) || 0,
            }),
          },
        );
      } else if (tab === "facilities") {
        await adminRequest(
          editId ? `/admin/facilities/${editId}` : "/admin/facilities",
          {
            method: editId ? "PATCH" : "POST",
            body: JSON.stringify({
              title: fTitle,
              subtitle: fSub,
              category: fCategory,
              capacity: fExtra1,
              specs: fExtra2
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
              description: fDesc,
              imageUrl: fImage,
              showOnHome: fFlag,
            }),
          },
        );
      } else if (tab === "extracurriculars") {
        await adminRequest(
          editId
            ? `/admin/extracurriculars/${editId}`
            : "/admin/extracurriculars",
          {
            method: editId ? "PATCH" : "POST",
            body: JSON.stringify({
              title: fTitle,
              category: fCategory,
              schedule: fSub,
              coachName: fExtra1 || undefined,
              achievementsNote: fExtra2 || undefined,
              description: fDesc,
              imageUrl: fImage,
            }),
          },
        );
      } else {
        await adminRequest(
          editId ? `/admin/galleries/${editId}` : "/admin/galleries",
          {
            method: editId ? "PATCH" : "POST",
            body: JSON.stringify({
              title: fTitle,
              category: fCategory,
              eventDate: fSub || undefined,
              caption: fDesc || undefined,
              imageUrl: fImage,
            }),
          },
        );
      }

      showToast("Data berhasil disimpan.");
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (endpoint: string, id: string, title: string) => {
    const ok = await confirmAction({
      badgeText: "Konfirmasi Hapus",
      title: `Hapus "${title}"?`,
      description: "Data profil sekolah ini akan dihapus permanen.",
      confirmLabel: "Hapus Data",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/${endpoint}/${id}`, { method: "DELETE" });
      showToast("Data dihapus.");
      await loadAll();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus data.");
    }
  };

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Profil & Sarana Sekolah"
        description="Direktori pendidik, laboratorium & bengkel, ekstrakurikuler, serta galeri."
        actionLabel="Tambah Data"
        onAction={openCreate}
      />

      <MinimalSearchFilterBar
        tabs={[
          { key: "teachers", label: `Guru & Staf (${teachers.length})` },
          { key: "facilities", label: `Fasilitas (${facilities.length})` },
          {
            key: "extracurriculars",
            label: `Ekstrakurikuler (${ekskuls.length})`,
          },
          { key: "galleries", label: `Galeri (${galleries.length})` },
        ]}
        activeTab={tab}
        onTabChange={(k) => setTab(k as ProfileTab)}
      />

      {loading ? (
        <p className="p-6 text-xs text-slate-400">Memuat data...</p>
      ) : tab === "teachers" ? (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.06]" : "divide-slate-100"
            }`}
          >
            {teachers.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 px-6 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200/70 text-xs font-semibold text-slate-700">
                    {t.photoUrl ? (
                      <img
                        src={resolveMediaUrl(t.photoUrl)}
                        alt={t.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      t.fullName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-semibold">
                        {t.fullName}
                      </p>
                      {t.isFeatured && (
                        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                          Featured
                        </span>
                      )}
                      {t.isLeadership && (
                        <span className="rounded-md bg-slate-500/15 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          Tier {t.orgTier}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {t.roleTitle} · {t.unit}
                      {t.reportsTo ? ` · Atasan: ${t.reportsTo.fullName}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(t.id);
                      setFTitle(t.fullName);
                      setFSub(t.roleTitle);
                      setFCategory(t.unit);
                      setFExtra1(t.nipNuptk || "");
                      setFDesc(t.bio || "");
                      setFImage(t.photoUrl || "");
                      setFFlag(t.isLeadership);
                      setFTeacherFeatured(t.isFeatured);
                      setFTeacherTier(t.orgTier || 4);
                      setFTeacherReportsTo(t.reportsToId || "");
                      setFTeacherEducation(t.education || "");
                      setFTeacherExpertise(t.expertise || "");
                      setFTeacherExperience(t.experience || "");
                      setFTeacherEmail(t.email || "");
                      setFTeacherSortOrder(t.sortOrder || 0);
                      setModalOpen(true);
                    }}
                    className={`cursor-pointer rounded-lg p-1.5 text-slate-400 ${
                      isDark
                        ? "hover:bg-white/8 hover:text-white"
                        : "hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleDelete("teachers", t.id, t.fullName)
                    }
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(tab === "facilities"
            ? facilities.map((f) => ({
                id: f.id,
                title: f.title,
                meta: `${f.category} · ${f.capacity}`,
                image: f.imageUrl,
                onEdit: () => {
                  setEditId(f.id);
                  setFTitle(f.title);
                  setFSub(f.subtitle);
                  setFCategory(f.category);
                  setFExtra1(f.capacity);
                  setFExtra2((f.specs || []).join("\n"));
                  setFDesc(f.description);
                  setFImage(f.imageUrl);
                  setFFlag(f.showOnHome);
                  setModalOpen(true);
                },
                onDel: () => void handleDelete("facilities", f.id, f.title),
              }))
            : tab === "extracurriculars"
              ? ekskuls.map((ek) => ({
                  id: ek.id,
                  title: ek.title,
                  meta: `${ek.category} · ${ek.schedule}`,
                  image: ek.imageUrl,
                  onEdit: () => {
                    setEditId(ek.id);
                    setFTitle(ek.title);
                    setFCategory(ek.category);
                    setFSub(ek.schedule);
                    setFExtra1(ek.coachName || "");
                    setFExtra2(ek.achievementsNote || "");
                    setFDesc(ek.description);
                    setFImage(ek.imageUrl);
                    setModalOpen(true);
                  },
                  onDel: () =>
                    void handleDelete("extracurriculars", ek.id, ek.title),
                }))
              : galleries.map((g) => ({
                  id: g.id,
                  title: g.title,
                  meta: `${g.category}${g.eventDate ? ` · ${g.eventDate}` : ""}`,
                  image: g.imageUrl,
                  onEdit: () => {
                    setEditId(g.id);
                    setFTitle(g.title);
                    setFCategory(g.category);
                    setFSub(g.eventDate || "");
                    setFDesc(g.caption || "");
                    setFImage(g.imageUrl);
                    setModalOpen(true);
                  },
                  onDel: () => void handleDelete("galleries", g.id, g.title),
                }))
          ).map((row) => (
            <article
              key={row.id}
              className={`flex flex-col justify-between overflow-hidden rounded-[24px] border p-3.5 ${card}`}
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={resolveMediaUrl(row.image)}
                    alt={row.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-1.5 pt-3">
                  <p className="text-[11px] text-slate-400">{row.meta}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{row.title}</h3>
                </div>
              </div>
              <div
                className={`mt-3 flex justify-end gap-1 border-t px-1.5 pt-2.5 ${
                  isDark ? "border-white/[0.06]" : "border-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={row.onEdit}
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
                  onClick={row.onDel}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        confirmClose={Boolean(fTitle.trim() || fDesc.trim())}
        title={editId ? "Edit Data" : "Tambah Data"}
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3.5">
          <div>
            <label className={label}>
              {tab === "teachers" ? "Nama Lengkap & Gelar" : "Judul"}
            </label>
            <input
              type="text"
              required
              value={fTitle}
              onChange={(e) => setFTitle(e.target.value)}
              className={input}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>
                {tab === "teachers" ? "Unit Kerja" : "Kategori"}
              </label>
              <input
                type="text"
                required
                value={fCategory}
                onChange={(e) => setFCategory(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>
                {tab === "teachers"
                  ? "Jabatan"
                  : tab === "facilities"
                    ? "Subjudul"
                    : tab === "extracurriculars"
                      ? "Jadwal"
                      : "Tanggal"}
              </label>
              <input
                type="text"
                required={tab !== "galleries"}
                value={fSub}
                onChange={(e) => setFSub(e.target.value)}
                className={input}
              />
            </div>
          </div>

          {(tab === "teachers" ||
            tab === "facilities" ||
            tab === "extracurriculars") && (
            <div>
              <label className={label}>
                {tab === "teachers"
                  ? "NIP / NUPTK (Opsional)"
                  : tab === "facilities"
                    ? "Kapasitas"
                    : "Pembina"}
              </label>
              <input
                type="text"
                required={tab === "facilities"}
                value={fExtra1}
                onChange={(e) => setFExtra1(e.target.value)}
                className={input}
              />
            </div>
          )}

          {tab === "facilities" && (
            <div>
              <label className={label}>Spesifikasi (1 per baris)</label>
              <textarea
                rows={2}
                value={fExtra2}
                onChange={(e) => setFExtra2(e.target.value)}
                className={input}
              />
            </div>
          )}

          <div>
            <label className={label}>
              {tab === "teachers" ? "Kata-Kata Motivasi / Biografi Singkat" : "Keterangan / Deskripsi"}
            </label>
            <textarea
              rows={3}
              required={tab === "facilities" || tab === "extracurriculars"}
              value={fDesc}
              onChange={(e) => setFDesc(e.target.value)}
              className={input}
            />
          </div>

          {tab === "teachers" && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={label}>Tingkatan Struktur Organisasi</label>
                  <AdminSelect
                    value={String(fTeacherTier)}
                    onChange={(next) => setFTeacherTier(Number(next))}
                    ariaLabel="Tingkatan Struktur Organisasi"
                    options={[
                      { value: "1", label: "Tingkat 1 · Pimpinan Utama", tone: "info" },
                      { value: "2", label: "Tingkat 2 · Wakasek / Manajemen", tone: "accent" },
                      { value: "3", label: "Tingkat 3 · Kaprog / Kepala Unit", tone: "warning" },
                      { value: "4", label: "Tingkat 4 · Guru & Staf", tone: "success" },
                    ]}
                  />
                </div>
                <div>
                  <label className={label}>Atasan Langsung (Struktur)</label>
                  <AdminSelect
                    value={fTeacherReportsTo}
                    onChange={setFTeacherReportsTo}
                    searchable
                    ariaLabel="Atasan Langsung"
                    options={[
                      { value: "", label: "Puncak / Tidak Ada Atasan" },
                      ...teachers
                        .filter((cand) => cand.id !== editId)
                        .map((cand) => ({
                          value: cand.id,
                          label: cand.fullName,
                          hint: cand.roleTitle,
                        })),
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={label}>Riwayat Pendidikan</label>
                  <input
                    type="text"
                    value={fTeacherEducation}
                    onChange={(e) => setFTeacherEducation(e.target.value)}
                    placeholder="Contoh: S.Pd. & M.Pd., Pendidikan Teknik"
                    className={input}
                  />
                </div>
                <div>
                  <label className={label}>Bidang Keahlian / Mapel</label>
                  <input
                    type="text"
                    value={fTeacherExpertise}
                    onChange={(e) => setFTeacherExpertise(e.target.value)}
                    placeholder="Contoh: Pemrograman Web & LKS"
                    className={input}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={label}>Email Kontak (Opsional)</label>
                  <input
                    type="email"
                    value={fTeacherEmail}
                    onChange={(e) => setFTeacherEmail(e.target.value)}
                    placeholder="nama@smkmarhas.sch.id"
                    className={input}
                  />
                </div>
                <div>
                  <label className={label}>Urutan Tampil</label>
                  <input
                    type="number"
                    value={fTeacherSortOrder}
                    onChange={(e) =>
                      setFTeacherSortOrder(Number(e.target.value))
                    }
                    className={input}
                  />
                </div>
              </div>

              <div>
                <label className={label}>
                  Riwayat Jabatan &amp; Pengalaman (1 per baris)
                </label>
                <textarea
                  rows={3}
                  value={fTeacherExperience}
                  onChange={(e) => setFTeacherExperience(e.target.value)}
                  placeholder="Kepala Program Keahlian PPLG&#10;Pembimbing LKS Web Technologies"
                  className={input}
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={fTeacherFeatured}
                    onChange={(e) => setFTeacherFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Jadikan Featured Profile (Figur Utama)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={fFlag}
                    onChange={(e) => setFFlag(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Masuk Struktur Manajemen</span>
                </label>
              </div>
            </>
          )}

          <ImageUploadField
            label="Foto / Gambar"
            value={fImage}
            onChange={setFImage}
            folder={tab}
          />

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
    </div>
  );
}
