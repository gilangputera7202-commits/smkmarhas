"use client";

import { Laptop, ShieldAlert, Trash2 } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect from "@/components/admin/AdminSelect";
import { useAdmin } from "@/lib/admin-context";

interface SettingRow {
  key: string;
  value: Record<string, string | boolean | number>;
  description: string | null;
}

interface OperatorRow {
  id: string;
  email: string;
  fullName: string;
  role: "SUPER_ADMIN" | "HUMAS_EDITOR" | "BKK_OFFICER" | "SPMB_PANITIA";
  isActive: boolean;
  lastLoginAt: string | null;
}

interface AuditRow {
  id: string;
  actorEmail: string | null;
  action: string;
  entity: string;
  summary: string;
  createdAt: string;
}

interface ActiveSessionRow {
  id: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

const SETTING_GROUP_META: Record<
  string,
  { title: string; subtitle: string }
> = {
  general_info: {
    title: "Identitas Resmi Sekolah",
    subtitle: "Nama sekolah, NPSN, akreditasi, kepala sekolah, dan status keunggulan.",
  },
  school_profile: {
    title: "Identitas Resmi Sekolah",
    subtitle: "Nama sekolah, akreditasi, kepala sekolah, dan status keunggulan.",
  },
  contact_info: {
    title: "Kontak, Alamat & Media Sosial",
    subtitle:
      "Tampil otomatis di Footer, Halaman Kontak, dan skema SEO Google.",
  },
  spmb_config: {
    title: "Portal Eksternal SPMB",
    subtitle:
      "Tautan pendaftaran resmi SPMB eksternal, tahun ajaran, dan status gelombang.",
  },
  hero_stats: {
    title: "Statistik Utama Beranda",
    subtitle: "Angka keterserapan lulusan, siswa aktif, mitra industri, dan guru bersertifikat.",
  },
  home_stats: {
    title: "Statistik & Highlight Beranda",
    subtitle: "Angka prestasi, mitra industri, dan metrik utama di beranda.",
  },
  media_upload_policy: {
    title: "Pengaman Unggah Video, Media & Embed Sosial",
    subtitle:
      "Sakelar pengaman untuk mengaktifkan/mematikan unggahan video (MP4/WebM), batas ukuran MB, dan tampilan embed sosial eksternal.",
  },
};

const FIELD_LABELS: Record<string, string> = {
  schoolName: "Nama Lengkap Sekolah",
  shortName: "Nama Singkat",
  shortTitle: "Judul Singkat",
  npsn: "Nomor Pokok Sekolah Nasional (NPSN)",
  tagline: "Slogan / Tagline",
  accreditation: "Predikat Akreditasi",
  status: "Status Keunggulan",
  principalName: "Nama Kepala Sekolah",
  principalTitle: "Jabatan Pimpinan",
  principalPhoto: "Foto Kepala Sekolah (URL)",
  address: "Alamat Lengkap Kampus",
  phone: "Nomor Telepon Resmi",
  whatsapp: "Nomor WhatsApp Resmi",
  whatsappUrl: "Tautan WhatsApp (wa.me)",
  mapsEmbedUrl: "Tautan Peta Google Maps",
  email: "Email Resmi Sekolah",
  operationalHours: "Jam Layanan Sekretariat",
  instagramUrl: "Tautan Instagram",
  youtubeUrl: "Tautan YouTube",
  tiktokUrl: "Tautan TikTok",
  facebookUrl: "Tautan Facebook",
  academicYear: "Tahun Ajaran Aktif",
  waveLabel: "Label Gelombang Pendaftaran",
  portalUrl: "URL Portal SPMB Eksternal",
  isOpen: "Pendaftaran Sedang Dibuka",
  ctaLabel: "Teks Tombol Utama SPMB",
  absorptionRate: "Tingkat Keterserapan Lulusan",
  activeStudents: "Jumlah Siswa Aktif",
  industryPartners: "Jumlah Mitra Industri",
  certifiedTeachers: "Guru Produktif Bersertifikat",
  highlightNote: "Catatan Sorotan Beranda",
  alumniRate: "Persentase Keterserapan Lulusan",
  industryPartnersCount: "Jumlah Mitra Industri",
  activeProgramsCount: "Jumlah Program Keahlian",
  establishedYear: "Tahun Berdiri",
  allowVideoUpload: "Izinkan Unggah Video (MP4/WebM) - Matikan Untuk Pengaman",
  maxVideoSizeMb: "Batas Maksimum Ukuran Video (MB, maks 50 MB)",
  maxImageSizeMb: "Batas Maksimum Ukuran Gambar (MB, maks 20 MB)",
  maxDocSizeMb: "Batas Maksimum Ukuran Dokumen PDF (MB, maks 25 MB)",
  allowExternalEmbeds:
    "Izinkan Embed Media Sosial Eksternal (Instagram, YouTube, TikTok)",
};

function humanizeField(key: string): string {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

function summarizeUserAgent(ua: string): string {
  const browser = ua.includes("Edg/")
    ? "Microsoft Edge"
    : ua.includes("Chrome/")
      ? "Google Chrome"
      : ua.includes("Firefox/")
        ? "Mozilla Firefox"
        : ua.includes("Safari/")
          ? "Safari"
          : "Peramban / API Client";
  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("Mac OS")
      ? "macOS"
      : ua.includes("Android")
        ? "Android"
        : ua.includes("iPhone")
          ? "iOS"
          : ua.includes("Linux")
            ? "Linux"
            : "Perangkat Lain";
  return `${browser} · ${os}`;
}

export default function AdminSettingsPage() {
  const { adminRequest, showToast, showErrorToast, confirmAction, user } = useAdmin();
  const { isDark, card, input, label } = useMinimalAdminTheme();

  const [tab, setTab] = useState<"settings" | "sessions" | "users" | "audit">(
    "settings",
  );
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [sessions, setSessions] = useState<ActiveSessionRow[]>([]);
  const [operators, setOperators] = useState<OperatorRow[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  const [userModal, setUserModal] = useState(false);
  const [uName, setUName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPass, setUPass] = useState("");
  const [uRole, setURole] = useState<OperatorRow["role"]>("HUMAS_EDITOR");

  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canEditSettings =
    user?.role === "SUPER_ADMIN" || user?.role === "SPMB_PANITIA";

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, l, sess] = await Promise.all([
        adminRequest<SettingRow[]>("/admin/settings"),
        adminRequest<AuditRow[]>("/admin/audit-logs?limit=80"),
        adminRequest<ActiveSessionRow[]>("/auth/sessions"),
      ]);
      setSettings(s);
      setLogs(l);
      setSessions(sess);
      if (isSuperAdmin) {
        const u = await adminRequest<OperatorRow[]>("/admin/users");
        setOperators(u);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pengaturan.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, isSuperAdmin, showToast]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadData();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadData]);

  const saveSettingRow = async (row: SettingRow) => {
    const labelTitle = SETTING_GROUP_META[row.key]?.title || row.key;
    const ok = await confirmAction({
      badgeText: "Konfirmasi Pengaturan Live",
      title: `Simpan perubahan pada "${labelTitle}"?`,
      description:
        "Perubahan konfigurasi ini akan langsung diterapkan ke seluruh halaman website publik SMK Marhas.",
      confirmLabel: "Simpan Pengaturan",
      tone: "info",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/settings/${row.key}`, {
        method: "PUT",
        body: JSON.stringify({
          value: row.value,
          description: row.description || undefined,
        }),
      });
      showToast(`Pengaturan "${labelTitle}" berhasil disimpan.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan.",
        "error",
      );
    }
  };

  const handleFieldChange = (
    rowKey: string,
    fieldKey: string,
    nextVal: string | boolean | number,
  ) => {
    setSettings((prev) =>
      prev.map((r) =>
        r.key === rowKey
          ? { ...r, value: { ...r.value, [fieldKey]: nextVal } }
          : r,
      ),
    );
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await confirmAction({
      badgeText: "Keamanan Akun",
      title: "Perbarui kata sandi akun Anda sekarang?",
      description:
        "Pastikan Anda mencatat kata sandi baru tersebut untuk proses login berikutnya.",
      confirmLabel: "Ya, Ubah Kata Sandi",
      tone: "warning",
    });
    if (!ok) return;
    setChangingPass(true);
    try {
      await adminRequest("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: curPass,
          newPassword: newPass,
        }),
      });
      setCurPass("");
      setNewPass("");
      showToast("Kata sandi berhasil diperbarui.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memperbarui sandi.",
        "error",
      );
    } finally {
      setChangingPass(false);
    }
  };

  const handleRevokeSession = async (session: ActiveSessionRow) => {
    const ok = await confirmAction({
      badgeText: "Keamanan Sesi",
      title: session.isCurrent
        ? "Cabut sesi perangkat yang sedang Anda gunakan?"
        : "Cabut sesi login dari perangkat ini?",
      description:
        "Perangkat tersebut akan langsung keluar dan perlu login ulang untuk mengakses admin.",
      confirmLabel: "Cabut Sesi",
      tone: "warning",
    });
    if (!ok) return;
    try {
      await adminRequest(`/auth/sessions/${session.id}`, { method: "DELETE" });
      showToast("Sesi perangkat berhasil dicabut.");
      setSessions((prev) => prev.filter((s) => s.id !== session.id));
    } catch (err) {
      showErrorToast(err, "Gagal mencabut sesi perangkat.");
    }
  };

  const handleCreateOperator = async (e: FormEvent) => {
    e.preventDefault();
    if (uRole === "SUPER_ADMIN") {
      const ok = await confirmAction({
        badgeText: "Hak Akses Penuh",
        title: `Berikan peran SUPER_ADMIN ke "${uEmail}"?`,
        description:
          "Akun SUPER_ADMIN memiliki kendali penuh termasuk mengelola operator, pengaturan sekolah, dan menghapus konten.",
        confirmLabel: "Buat Super Admin",
        tone: "warning",
      });
      if (!ok) return;
    }
    try {
      await adminRequest("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          fullName: uName,
          email: uEmail,
          password: uPass,
          role: uRole,
        }),
      });
      setUserModal(false);
      setUName("");
      setUEmail("");
      setUPass("");
      showToast("Operator baru ditambahkan.");
      await loadData();
    } catch (err) {
      showErrorToast(err, "Gagal menambah operator baru.");
    }
  };

  const handleDeleteOperator = async (op: OperatorRow) => {
    const ok = await confirmAction({
      badgeText: "Hapus Akun Operator",
      title: `Hapus operator "${op.email}"?`,
      description: "Akun operator ini akan kehilangan seluruh akses portal admin.",
      confirmLabel: "Hapus Operator",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/users/${op.id}`, { method: "DELETE" });
      showToast("Operator dihapus.");
      await loadData();
    } catch (err) {
      showErrorToast(err, "Gagal menghapus operator.");
    }
  };

  const navTabs = [
    { key: "settings", label: "Konfigurasi Sekolah" },
    { key: "sessions", label: `Sesi Perangkat (${sessions.length})` },
    ...(isSuperAdmin
      ? [{ key: "users", label: `Operator (${operators.length})` }]
      : []),
    { key: "audit", label: `Log Audit (${logs.length})` },
  ];

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Pengaturan & Tata Kelola"
        description="Konfigurasi identitas sekolah, kontrol sesi perangkat aktif, akun operator RBAC, dan jejak audit."
        actionLabel={
          tab === "users" && isSuperAdmin ? "Tambah Operator" : undefined
        }
        onAction={
          tab === "users" && isSuperAdmin
            ? () => setUserModal(true)
            : undefined
        }
      />

      <MinimalSearchFilterBar
        tabs={navTabs}
        activeTab={tab}
        onTabChange={(k) =>
          setTab(k as "settings" | "sessions" | "users" | "audit")
        }
      />

      {loading ? (
        <p className="p-6 text-xs text-slate-400">Memuat pengaturan...</p>
      ) : tab === "settings" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {settings.map((row) => {
              const meta = SETTING_GROUP_META[row.key];
              return (
                <section
                  key={row.key}
                  className={`rounded-[24px] border p-6 ${card}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold">
                        {meta?.title || row.key.replace(/_/g, " ")}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {meta?.subtitle || row.description || ""}
                      </p>
                    </div>
                    {canEditSettings ? (
                      <button
                        type="button"
                        onClick={() => void saveSettingRow(row)}
                        className="shrink-0 cursor-pointer rounded-full bg-[#111315] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#272c34]"
                      >
                        Simpan
                      </button>
                    ) : (
                      <span className="rounded-full bg-slate-500/10 px-3 py-1 text-[10px] font-semibold text-slate-400">
                        Hanya Baca
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {Object.entries(row.value || {}).map(([k, v]) =>
                      typeof v === "boolean" ? (
                        <label
                          key={k}
                          className="flex cursor-pointer items-center gap-2.5 pt-2 text-xs font-medium sm:col-span-2"
                        >
                          <input
                            type="checkbox"
                            disabled={!canEditSettings}
                            checked={v}
                            onChange={(e) =>
                              handleFieldChange(row.key, k, e.target.checked)
                            }
                            className="h-4 w-4 rounded accent-[#111315]"
                          />
                          <span>{humanizeField(k)}</span>
                        </label>
                      ) : typeof v === "number" ? (
                        <div key={k}>
                          <label className={label}>{humanizeField(k)}</label>
                          <input
                            type="number"
                            min={1}
                            max={k === "maxVideoSizeMb" ? 50 : 25}
                            disabled={!canEditSettings}
                            value={v}
                            onChange={(e) => {
                              const parsed = Number(e.target.value);
                              handleFieldChange(
                                row.key,
                                k,
                                Number.isFinite(parsed) && parsed >= 1
                                  ? Math.round(parsed)
                                  : 1,
                              );
                            }}
                            className={`${input} disabled:opacity-65`}
                          />
                        </div>
                      ) : (
                        <div key={k}>
                          <label className={label}>{humanizeField(k)}</label>
                          <input
                            type="text"
                            disabled={!canEditSettings}
                            value={String(v)}
                            onChange={(e) =>
                              handleFieldChange(row.key, k, e.target.value)
                            }
                            className={`${input} disabled:opacity-65`}
                          />
                        </div>
                      ),
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="lg:col-span-4">
            <section className={`rounded-[24px] border p-6 ${card}`}>
              <h3 className="text-sm font-bold">Ubah Kata Sandi</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Enkripsi satu arah Argon2id · mencabut seluruh sesi perangkat
                lama
              </p>

              <form
                onSubmit={(e) => void handlePasswordChange(e)}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className={label}>Kata Sandi Saat Ini</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={curPass}
                    onChange={(e) => setCurPass(e.target.value)}
                    className={input}
                  />
                </div>
                <div>
                  <label className={label}>Kata Sandi Baru (min. 8 karakter)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className={input}
                  />
                </div>
                <button
                  type="submit"
                  disabled={changingPass}
                  className="mt-1 w-full cursor-pointer rounded-xl bg-[#111315] py-2.5 text-xs font-semibold text-white hover:bg-[#272c34]"
                >
                  {changingPass ? "Memproses..." : "Perbarui Sandi"}
                </button>
              </form>
            </section>
          </div>
        </div>
      ) : tab === "sessions" ? (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div
            className={`flex items-center justify-between border-b px-6 py-4 ${
              isDark ? "border-white/[0.06]" : "border-slate-100"
            }`}
          >
            <div>
              <h3 className="text-sm font-bold">Sesi Perangkat Aktif Anda</h3>
              <p className="text-xs text-slate-400">
                Kelola seluruh perangkat yang sedang masuk menggunakan akun{" "}
                <span className="font-semibold">{user?.email}</span>.
              </p>
            </div>
          </div>

          {sessions.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-400">
              Tidak ada sesi aktif yang tercatat.
            </p>
          ) : (
            <div
              className={`divide-y ${
                isDark ? "divide-white/[0.06]" : "divide-slate-100"
              }`}
            >
              {[...sessions]
                .sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent))
                .map((sess) => (
                <div
                  key={sess.id}
                  className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        sess.isCurrent
                          ? "bg-[#d8f664] text-[#111315]"
                          : "bg-slate-500/10 text-slate-400"
                      }`}
                    >
                      <Laptop className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">
                          {summarizeUserAgent(sess.userAgent)}
                        </p>
                        {sess.isCurrent && (
                          <span className="rounded-full bg-[#d8f664] px-2.5 py-0.5 text-[10px] font-bold text-[#111315]">
                            Perangkat Ini
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        IP: {sess.ipAddress} · Masuk{" "}
                        {new Date(sess.createdAt).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Berlaku hingga{" "}
                        {new Date(sess.expiresAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  {sess.isCurrent ? (
                    <span className="inline-flex shrink-0 items-center self-start rounded-full bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-600 sm:self-center">
                      Sesi Aktif
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleRevokeSession(sess)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white sm:self-center"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Cabut Sesi
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : tab === "users" ? (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.06]" : "divide-slate-100"
            }`}
          >
            {operators.map((op) => (
              <div
                key={op.id}
                className="flex items-center justify-between gap-3 px-6 py-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">{op.fullName}</p>
                    <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                      {op.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{op.email}</p>
                </div>

                {op.id !== user?.id && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteOperator(op)}
                    className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead
                className={
                  isDark
                    ? "border-b border-white/[0.06] text-slate-400"
                    : "border-b border-slate-100 bg-slate-50/70 text-slate-500"
                }
              >
                <tr>
                  <th className="px-6 py-3.5 font-medium">Waktu</th>
                  <th className="px-6 py-3.5 font-medium">Operator</th>
                  <th className="px-6 py-3.5 font-medium">Aksi</th>
                  <th className="px-6 py-3.5 font-medium">Ringkasan</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  isDark ? "divide-white/[0.05]" : "divide-slate-100"
                }`}
              >
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap px-6 py-3 text-slate-400 tabular-nums">
                      {new Date(log.createdAt).toLocaleString("id-ID", {
                        dateStyle: "short",
                        timeStyle: "medium",
                      })}
                    </td>
                    <td className="px-6 py-3 font-medium">
                      {log.actorEmail || "Sistem"}
                    </td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-500">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminModal
        open={userModal}
        onClose={() => setUserModal(false)}
        title="Tambah Operator Baru"
      >
        <form
          onSubmit={(e) => void handleCreateOperator(e)}
          className="space-y-3.5"
        >
          <div>
            <label className={label}>Nama Lengkap</label>
            <input
              type="text"
              required
              value={uName}
              onChange={(e) => setUName(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Email</label>
            <input
              type="email"
              required
              value={uEmail}
              onChange={(e) => setUEmail(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label className={label}>Hak Akses (Role)</label>
            <AdminSelect
              value={uRole}
              onChange={(next) => setURole(next as OperatorRow["role"])}
              ariaLabel="Hak Akses Role"
              options={[
                { value: "HUMAS_EDITOR", label: "HUMAS_EDITOR - Redaksi & Berita", tone: "info" },
                { value: "BKK_OFFICER", label: "BKK_OFFICER - Bursa Kerja & Mitra", tone: "accent" },
                { value: "SPMB_PANITIA", label: "SPMB_PANITIA - Pengumuman & SPMB", tone: "success" },
                { value: "SUPER_ADMIN", label: "SUPER_ADMIN - Akses Penuh", tone: "danger" },
              ]}
            />
          </div>
          <div>
            <label className={label}>Kata Sandi Awal</label>
            <input
              type="password"
              required
              minLength={8}
              value={uPass}
              onChange={(e) => setUPass(e.target.value)}
              className={input}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setUserModal(false)}
              className="cursor-pointer rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Batal
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#0e1726] px-5 py-2 text-xs font-semibold text-white"
            >
              Buat Akun
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
