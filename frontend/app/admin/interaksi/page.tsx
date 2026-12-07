"use client";

import { Pencil, Trash2 } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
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

type InteractionTab = "inquiries" | "testimonials" | "partners" | "faqs";
type InquiryStatus = "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";

interface InquiryRecord {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: InquiryStatus;
}

interface TestimonialRecord {
  id: string;
  headline: string;
  quote: string;
  authorName: string;
  authorRole: string;
  imageUrl: string;
}

interface PartnerRecord {
  id: string;
  name: string;
  logoUrl: string;
  sector: string;
  city: string | null;
  isWordmark: boolean;
  marqueeRow: number;
}

interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const INQUIRY_STATUS_OPTIONS: AdminSelectOption[] = [
  { value: "UNREAD", label: "UNREAD - Belum Dibaca", tone: "danger" },
  { value: "READ", label: "READ - Sudah Dibaca", tone: "warning" },
  { value: "REPLIED", label: "REPLIED - Sudah Dibalas", tone: "success" },
  { value: "ARCHIVED", label: "ARCHIVED - Diarsipkan", tone: "neutral" },
];

export default function AdminInteractionsPage() {
  const { adminRequest, showToast, showErrorToast, confirmAction, refreshBadges } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [tab, setTab] = useState<InteractionTab>("inquiries");
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [partners, setPartners] = useState<PartnerRecord[]>([]);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [f1, setF1] = useState("");
  const [f2, setF2] = useState("");
  const [f3, setF3] = useState("");
  const [f4, setF4] = useState("");
  const [fImg, setFImg] = useState("");
  const [fBool, setFBool] = useState(false);
  const [fNum, setFNum] = useState(1);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inq, test, part, fq] = await Promise.all([
        adminRequest<InquiryRecord[]>("/admin/inquiries"),
        adminRequest<TestimonialRecord[]>("/admin/testimonials"),
        adminRequest<PartnerRecord[]>("/admin/partners"),
        adminRequest<FaqRecord[]>("/admin/faqs"),
      ]);
      setInquiries(inq);
      setTestimonials(test);
      setPartners(part);
      setFaqs(fq);
      await refreshBadges();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat data.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, refreshBadges, showToast]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadAll();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadAll]);

  const updateInquiryStatus = async (
    inq: InquiryRecord,
    status: InquiryStatus,
  ) => {
    if (status === inq.status) return;
    if (status === "REPLIED" || status === "ARCHIVED") {
      const ok = await confirmAction({
        badgeText: "Verifikasi Status Pesan",
        title: `Ubah status pesan "${inq.firstName}" menjadi ${status}?`,
        description:
          status === "ARCHIVED"
            ? "Pesan akan dipindahkan ke arsip dan tidak muncul sebagai pesan aktif yang perlu dibalas."
            : "Pastikan balasan resmi sekolah sudah dikirim ke email pengirim sebelum menandai REPLIED.",
        confirmLabel: `Tetapkan ${status}`,
        tone: status === "ARCHIVED" ? "warning" : "info",
      });
      if (!ok) return;
    }

    try {
      await adminRequest(`/admin/inquiries/${inq.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      showToast(`Status pesan diubah menjadi ${status}.`);
      await loadAll();
    } catch (err) {
      showErrorToast(err, "Gagal memperbarui status pesan.");
    }
  };

  const openCreate = () => {
    setEditId(null);
    setF1("");
    setF2("");
    setF3("");
    setF4("");
    setFImg(
      tab === "partners"
        ? "/images/partners/toyota.svg"
        : "/images/model-left.webp",
    );
    setFBool(false);
    setFNum(1);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (tab === "testimonials") {
        await adminRequest(
          editId ? `/admin/testimonials/${editId}` : "/admin/testimonials",
          {
            method: editId ? "PATCH" : "POST",
            body: JSON.stringify({
              headline: f1,
              quote: f2,
              authorName: f3,
              authorRole: f4,
              imageUrl: fImg,
            }),
          },
        );
      } else if (tab === "partners") {
        await adminRequest(
          editId ? `/admin/partners/${editId}` : "/admin/partners",
          {
            method: editId ? "PATCH" : "POST",
            body: JSON.stringify({
              name: f1,
              sector: f2 || "Manufaktur & Teknologi",
              city: f3 || undefined,
              logoUrl: fImg,
              isWordmark: fBool,
              marqueeRow: Number(fNum),
            }),
          },
        );
      } else if (tab === "faqs") {
        await adminRequest(editId ? `/admin/faqs/${editId}` : "/admin/faqs", {
          method: editId ? "PATCH" : "POST",
          body: JSON.stringify({
            question: f1,
            answer: f2,
            category: f3 || "SPMB & Umum",
          }),
        });
      }
      showToast("Data disimpan.");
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
      description: "Data yang sudah dihapus tidak dapat dikembalikan.",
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
        title="Interaksi & Kemitraan"
        description="Kotak masuk kontak publik, testimoni, mitra industri, dan FAQ."
        actionLabel={tab !== "inquiries" ? "Tambah Data" : undefined}
        onAction={tab !== "inquiries" ? openCreate : undefined}
      />

      <MinimalSearchFilterBar
        tabs={[
          { key: "inquiries", label: `Kotak Masuk (${inquiries.length})` },
          { key: "testimonials", label: `Testimoni (${testimonials.length})` },
          { key: "partners", label: `Mitra Industri (${partners.length})` },
          { key: "faqs", label: `FAQ (${faqs.length})` },
        ]}
        activeTab={tab}
        onTabChange={(k) => setTab(k as InteractionTab)}
      />

      {loading ? (
        <div className={`space-y-3 rounded-[24px] border p-5 ${card}`}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-2xl" />
          ))}
        </div>
      ) : tab === "inquiries" ? (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.06]" : "divide-slate-100"
            }`}
          >
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-col justify-between gap-4 px-6 py-4 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">
                      {inq.firstName} {inq.lastName || ""}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        inq.status === "UNREAD"
                          ? "bg-rose-500/12 text-rose-600"
                          : "bg-slate-500/10 text-slate-500"
                      }`}
                    >
                      {inq.status}
                    </span>
                    <span className="text-xs text-slate-400">· {inq.email}</span>
                  </div>
                  <p className="max-w-3xl text-xs leading-relaxed text-slate-500">
                    {inq.message}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <AdminSelect
                    value={inq.status}
                    onChange={(next) =>
                      void updateInquiryStatus(inq, next as InquiryStatus)
                    }
                    pill
                    size="sm"
                    align="right"
                    className="w-48"
                    ariaLabel={`Ubah status pesan ${inq.firstName}`}
                    options={INQUIRY_STATUS_OPTIONS}
                  />

                  <a
                    href={`mailto:${inq.email}?subject=Balasan%20SMK%20Marhas`}
                    className="inline-flex h-8 items-center rounded-full bg-[#0e1726] px-3.5 text-xs font-medium text-white hover:bg-[#1e293b]"
                  >
                    Balas
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      void handleDelete("inquiries", inq.id, inq.firstName)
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
      ) : tab === "partners" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {partners.map((p) => (
            <article
              key={p.id}
              className={`flex flex-col justify-between rounded-[22px] border p-4 text-center ${card}`}
            >
              <div>
                <div className="mx-auto flex h-14 items-center justify-center rounded-xl bg-slate-50 p-2.5">
                  <img
                    src={resolveMediaUrl(p.logoUrl)}
                    alt={p.name}
                    className="max-h-9 w-auto object-contain"
                  />
                </div>
                <h3 className="mt-2.5 text-sm font-semibold">{p.name}</h3>
                <p className="text-[11px] text-slate-400">
                  Baris {p.marqueeRow}
                </p>
              </div>
              <div className="mt-3 flex justify-center gap-1 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(p.id);
                    setF1(p.name);
                    setF2(p.sector);
                    setF3(p.city || "");
                    setFImg(p.logoUrl);
                    setFBool(p.isWordmark);
                    setFNum(p.marqueeRow);
                    setModalOpen(true);
                  }}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete("partners", p.id, p.name)}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.06]" : "divide-slate-100"
            }`}
          >
            {(tab === "testimonials"
              ? testimonials.map((t) => ({
                  id: t.id,
                  title: t.headline,
                  sub: `${t.authorName} · ${t.authorRole}`,
                  body: t.quote,
                  onEdit: () => {
                    setEditId(t.id);
                    setF1(t.headline);
                    setF2(t.quote);
                    setF3(t.authorName);
                    setF4(t.authorRole);
                    setFImg(t.imageUrl);
                    setModalOpen(true);
                  },
                  onDel: () =>
                    void handleDelete("testimonials", t.id, t.authorName),
                }))
              : faqs.map((fq) => ({
                  id: fq.id,
                  title: fq.question,
                  sub: fq.category,
                  body: fq.answer,
                  onEdit: () => {
                    setEditId(fq.id);
                    setF1(fq.question);
                    setF2(fq.answer);
                    setF3(fq.category);
                    setModalOpen(true);
                  },
                  onDel: () => void handleDelete("faqs", fq.id, fq.question),
                }))
            ).map((row) => (
              <div
                key={row.id}
                className="flex items-start justify-between gap-4 px-6 py-4"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-blue-600">
                    {row.sub}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold">{row.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {row.body}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={row.onEdit}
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
                    onClick={row.onDel}
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        confirmClose={Boolean(f1.trim() || f2.trim())}
        title={editId ? "Edit Data" : "Tambah Data"}
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3.5">
          <div>
            <label className={label}>
              {tab === "testimonials"
                ? "Headline Kutipan"
                : tab === "partners"
                  ? "Nama Mitra"
                  : "Pertanyaan"}
            </label>
            <input
              type="text"
              required
              value={f1}
              onChange={(e) => setF1(e.target.value)}
              className={input}
            />
          </div>

          {tab === "partners" ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={label}>Sektor</label>
                  <input
                    type="text"
                    value={f2}
                    onChange={(e) => setF2(e.target.value)}
                    className={input}
                  />
                </div>
                <div>
                  <label className={label}>Baris Marquee</label>
                  <AdminSelect
                    value={String(fNum)}
                    onChange={(next) => setFNum(Number(next))}
                    ariaLabel="Baris Marquee"
                    options={[
                      { value: "1", label: "Baris 1 (Atas)" },
                      { value: "2", label: "Baris 2 (Bawah)" },
                    ]}
                  />
                </div>
              </div>
              <ImageUploadField
                label="Logo"
                value={fImg}
                onChange={setFImg}
                folder="partners"
              />
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={fBool}
                  onChange={(e) => setFBool(e.target.checked)}
                />
                <span>Logo berupa teks penuh (Wordmark)</span>
              </label>
            </>
          ) : (
            <>
              <div>
                <label className={label}>
                  {tab === "testimonials" ? "Isi Testimoni" : "Jawaban"}
                </label>
                <textarea
                  rows={3}
                  required
                  value={f2}
                  onChange={(e) => setF2(e.target.value)}
                  className={input}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={label}>
                    {tab === "testimonials" ? "Nama Tokoh" : "Kategori"}
                  </label>
                  <input
                    type="text"
                    required
                    value={f3}
                    onChange={(e) => setF3(e.target.value)}
                    className={input}
                  />
                </div>
                {tab === "testimonials" && (
                  <div>
                    <label className={label}>Jabatan / Peran</label>
                    <input
                      type="text"
                      required
                      value={f4}
                      onChange={(e) => setF4(e.target.value)}
                      className={input}
                    />
                  </div>
                )}
              </div>
              {tab === "testimonials" && (
                <ImageUploadField
                  label="Foto"
                  value={fImg}
                  onChange={setFImg}
                  folder="testimonials"
                />
              )}
            </>
          )}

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
