"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";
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

interface CompetencyItem {
  title: string;
  desc: string;
}

interface ProgramProjectRecord {
  id: string;
  programId: string;
  title: string;
  studentAuthor: string;
  batchYear: string | null;
  description: string;
  imageUrl: string | null;
  demoUrl: string | null;
  tags: string[];
  program?: { id: string; shortName: string; code: string };
}

interface ProgramRecord {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  headOfProgram: string | null;
  quotaInfo: string | null;
  competencies: CompetencyItem[];
  careerProspects: string[];
  toolsAndTech: string[];
}

export default function AdminProgramsPage() {
  const { adminRequest, showToast, showErrorToast, confirmAction } = useAdmin();
  const { isDark, card, subtleCard, input, label } = useMinimalAdminTheme();

  const [activeTab, setActiveTab] = useState<"programs" | "projects">(
    "programs",
  );
  const [programs, setPrograms] = useState<ProgramRecord[]>([]);
  const [projects, setProjects] = useState<ProgramProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [progModal, setProgModal] = useState(false);
  const [editingProg, setEditingProg] = useState<ProgramRecord | null>(null);
  const [pName, setPName] = useState("");
  const [pTagline, setPTagline] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pHead, setPHead] = useState("");
  const [pQuota, setPQuota] = useState("");
  const [pCareers, setPCareers] = useState("");
  const [pTools, setPTools] = useState("");
  const [pCompetenciesText, setPCompetenciesText] = useState("");
  const [savingProg, setSavingProg] = useState(false);

  const [projModal, setProjModal] = useState(false);
  const [editingProj, setEditingProj] = useState<ProgramProjectRecord | null>(
    null,
  );
  const [projProgramId, setProjProgramId] = useState("");
  const [projTitle, setProjTitle] = useState("");
  const [projAuthor, setProjAuthor] = useState("");
  const [projBatch, setProjBatch] = useState("Angkatan 2026");
  const [projDesc, setProjDesc] = useState("");
  const [projImg, setProjImg] = useState("/images/fasilitas-coding.webp");
  const [projDemo, setProjDemo] = useState("");
  const [projTags, setProjTags] = useState("");
  const [savingProj, setSavingProj] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, projRes] = await Promise.all([
        adminRequest<ProgramRecord[]>("/admin/programs"),
        adminRequest<ProgramProjectRecord[]>("/admin/program-projects"),
      ]);
      setPrograms(progRes);
      setProjects(projRes);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data jurusan.",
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

  const openEditProgram = (prog: ProgramRecord) => {
    setEditingProg(prog);
    setPName(prog.name);
    setPTagline(prog.tagline);
    setPDesc(prog.description);
    setPHead(prog.headOfProgram || "");
    setPQuota(prog.quotaInfo || "");
    setPCareers((prog.careerProspects || []).join("\n"));
    setPTools((prog.toolsAndTech || []).join(", "));
    setPCompetenciesText(
      (prog.competencies || [])
        .map((c) => `${c.title} | ${c.desc}`)
        .join("\n"),
    );
    setProgModal(true);
  };

  const saveProgram = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProg) return;
    const ok = await confirmAction({
      badgeText: "Konfirmasi Kurikulum Live",
      title: `Simpan perubahan profil jurusan "${editingProg.shortName}"?`,
      description:
        "Perubahan nama, kaprog, kuota, kompetensi, dan prospek karier akan langsung tampil di halaman publik jurusan.",
      confirmLabel: "Ya, Simpan Kurikulum",
      tone: "info",
    });
    if (!ok) return;
    setSavingProg(true);
    try {
      const parsedCompetencies = pCompetenciesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [t, ...rest] = line.split("|");
          return {
            title: (t || "").trim(),
            desc:
              rest.join("|").trim() || "Kompetensi keahlian standar industri.",
          };
        });

      await adminRequest(`/admin/programs/${editingProg.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: pName,
          tagline: pTagline,
          description: pDesc,
          headOfProgram: pHead,
          quotaInfo: pQuota,
          competencies: parsedCompetencies,
          careerProspects: pCareers
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          toolsAndTech: pTools
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      showToast(`Profil ${editingProg.shortName} disimpan.`);
      setProgModal(false);
      await loadAll();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memperbarui.",
        "error",
      );
    } finally {
      setSavingProg(false);
    }
  };

  const openCreateProject = () => {
    setEditingProj(null);
    setProjProgramId(programs[0]?.id || "");
    setProjTitle("");
    setProjAuthor("");
    setProjBatch("Angkatan 2026");
    setProjDesc("");
    setProjImg("/images/fasilitas-coding.webp");
    setProjDemo("");
    setProjTags("Next.js, TypeScript");
    setProjModal(true);
  };

  const openEditProject = (proj: ProgramProjectRecord) => {
    setEditingProj(proj);
    setProjProgramId(proj.programId);
    setProjTitle(proj.title);
    setProjAuthor(proj.studentAuthor);
    setProjBatch(proj.batchYear || "");
    setProjDesc(proj.description);
    setProjImg(proj.imageUrl || "");
    setProjDemo(proj.demoUrl || "");
    setProjTags((proj.tags || []).join(", "));
    setProjModal(true);
  };

  const saveProject = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProj(true);
    try {
      const payload = {
        programId: projProgramId,
        title: projTitle,
        studentAuthor: projAuthor,
        batchYear: projBatch || undefined,
        description: projDesc,
        imageUrl: projImg || undefined,
        demoUrl: projDemo || undefined,
        tags: projTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (editingProj) {
        await adminRequest(`/admin/program-projects/${editingProj.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showToast("Karya siswa diperbarui.");
      } else {
        await adminRequest("/admin/program-projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Karya siswa ditambahkan.");
      }
      setProjModal(false);
      await loadAll();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan karya.",
        "error",
      );
    } finally {
      setSavingProj(false);
    }
  };

  const deleteProject = async (proj: ProgramProjectRecord) => {
    const ok = await confirmAction({
      badgeText: "Konfirmasi Hapus",
      title: `Hapus karya "${proj.title}"?`,
      description: "Data karya siswa ini akan dihapus permanen.",
      confirmLabel: "Hapus Karya",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/program-projects/${proj.id}`, {
        method: "DELETE",
      });
      showToast("Karya dihapus.");
      await loadAll();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus karya siswa.");
    }
  };

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Jurusan & Karya Siswa"
        description="Kurikulum program keahlian PPLG & Teknik Mesin beserta portofolio proyek siswa."
        countLabel={`${programs.length} Jurusan · ${projects.length} Karya`}
        actionLabel={activeTab === "projects" ? "Tambah Karya" : undefined}
        onAction={activeTab === "projects" ? openCreateProject : undefined}
      />

      <MinimalSearchFilterBar
        tabs={[
          { key: "programs", label: `Kurikulum Jurusan (${programs.length})` },
          { key: "projects", label: `Proyek Siswa (${projects.length})` },
        ]}
        activeTab={activeTab}
        onTabChange={(k) => setActiveTab(k as "programs" | "projects")}
      />

      {loading ? (
        <p className="p-6 text-xs text-slate-400">Memuat data jurusan...</p>
      ) : activeTab === "programs" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {programs.map((prog) => (
            <section
              key={prog.id}
              className={`flex flex-col justify-between rounded-[24px] border p-6 ${card}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-semibold">
                    {prog.code}
                  </span>
                  <a
                    href={`/jurusan/${prog.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                  >
                    Halaman Publik
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <h3 className="mt-3 font-[family-name:var(--font-bricolage)] text-lg font-bold">
                  {prog.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{prog.tagline}</p>

                <div
                  className={`mt-4 grid grid-cols-2 gap-3 rounded-2xl border p-3.5 text-xs ${subtleCard}`}
                >
                  <div>
                    <span className="text-[11px] text-slate-400">
                      Ketua Program
                    </span>
                    <p className="mt-0.5 font-semibold">
                      {prog.headOfProgram || "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">
                      Daya Tampung
                    </span>
                    <p className="mt-0.5 font-semibold">
                      {prog.quotaInfo || "-"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(prog.toolsAndTech || []).map((tech) => (
                    <span
                      key={tech}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] ${
                        isDark
                          ? "bg-white/6 text-slate-300"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`mt-5 flex justify-end border-t pt-4 ${
                  isDark ? "border-white/[0.06]" : "border-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => openEditProgram(prog)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0e1726] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e293b]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Kurikulum</span>
                </button>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => (
            <article
              key={proj.id}
              className={`flex flex-col justify-between overflow-hidden rounded-[24px] border p-3.5 ${card}`}
            >
              <div>
                {proj.imageUrl && (
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                    <img
                      src={resolveMediaUrl(proj.imageUrl)}
                      alt={proj.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="px-1.5 pt-3.5">
                  <span className="text-[11px] font-medium text-blue-600">
                    {proj.program?.shortName || "Jurusan"}
                  </span>
                  <h3 className="mt-0.5 text-sm font-semibold">{proj.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {proj.studentAuthor}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                    {proj.description}
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 flex justify-end gap-1 border-t px-1.5 pt-3 ${
                  isDark ? "border-white/[0.06]" : "border-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => openEditProject(proj)}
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
                  onClick={() => void deleteProject(proj)}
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
        open={progModal}
        onClose={() => setProgModal(false)}
        confirmClose={Boolean(pName.trim() || pDesc.trim())}
        title={`Edit Jurusan ${editingProg?.shortName || ""}`}
      >
        <form onSubmit={(e) => void saveProgram(e)} className="space-y-3.5">
          <div>
            <label className={label}>Nama Program Keahlian</label>
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Tagline</label>
            <input
              type="text"
              required
              value={pTagline}
              onChange={(e) => setPTagline(e.target.value)}
              className={input}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Ketua Program</label>
              <input
                type="text"
                value={pHead}
                onChange={(e) => setPHead(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Info Rombel &amp; Kuota</label>
              <input
                type="text"
                value={pQuota}
                onChange={(e) => setPQuota(e.target.value)}
                className={input}
              />
            </div>
          </div>
          <div>
            <label className={label}>Deskripsi</label>
            <textarea
              rows={3}
              required
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>
              Kompetensi Utama (1 per baris: Judul | Penjelasan)
            </label>
            <textarea
              rows={4}
              value={pCompetenciesText}
              onChange={(e) => setPCompetenciesText(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Prospek Karier (1 per baris)</label>
            <textarea
              rows={3}
              value={pCareers}
              onChange={(e) => setPCareers(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Teknologi &amp; Alat (pisahkan koma)</label>
            <input
              type="text"
              value={pTools}
              onChange={(e) => setPTools(e.target.value)}
              className={input}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setProgModal(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingProg}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white"
            >
              {savingProg ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={projModal}
        onClose={() => setProjModal(false)}
        confirmClose={Boolean(projTitle.trim() || projDesc.trim())}
        title={editingProj ? "Edit Karya Siswa" : "Tambah Karya Siswa"}
      >
        <form onSubmit={(e) => void saveProject(e)} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Jurusan</label>
              <AdminSelect
                value={projProgramId}
                onChange={setProjProgramId}
                ariaLabel="Jurusan Karya"
                options={programs.map((p) => ({ value: p.id, label: p.shortName }))}
              />
            </div>
            <div>
              <label className={label}>Angkatan</label>
              <input
                type="text"
                value={projBatch}
                onChange={(e) => setProjBatch(e.target.value)}
                className={input}
              />
            </div>
          </div>
          <div>
            <label className={label}>Judul Karya</label>
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Pembuat</label>
            <input
              type="text"
              required
              value={projAuthor}
              onChange={(e) => setProjAuthor(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Deskripsi</label>
            <textarea
              rows={2}
              required
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              className={input}
            />
          </div>
          <ImageUploadField
            label="Foto Karya"
            value={projImg}
            onChange={setProjImg}
            folder="projects"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label}>Tag Teknologi (koma)</label>
              <input
                type="text"
                value={projTags}
                onChange={(e) => setProjTags(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label className={label}>Tautan Demo (Opsional)</label>
              <input
                type="text"
                value={projDemo}
                onChange={(e) => setProjDemo(e.target.value)}
                className={input}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setProjModal(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingProj}
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white"
            >
              {savingProj ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
