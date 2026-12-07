"use client";

import {
  Check,
  Film,
  FolderOpen,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAdmin } from "@/lib/admin-context";
import { resolveMediaUrl } from "@/lib/api";

interface MediaUploadPolicy {
  allowVideoUpload: boolean;
  maxVideoSizeMb: number;
  maxImageSizeMb: number;
  maxDocSizeMb: number;
  allowExternalEmbeds: boolean;
}

interface VideoMediaAsset {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  folder: string;
  createdAt: string;
}

interface VideoUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: string;
}

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function VideoUploadField({
  label,
  value,
  onChange,
  folder = "news-videos",
}: VideoUploadFieldProps) {
  const { adminRequest, showToast, showErrorToast, isDark } = useAdmin();
  const [policy, setPolicy] = useState<MediaUploadPolicy | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [videoItems, setVideoItems] = useState<VideoMediaAsset[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    adminRequest<MediaUploadPolicy>("/admin/media/policy")
      .then((res) => {
        if (active) setPolicy(res);
      })
      .catch(() => {
        if (active) {
          setPolicy({
            allowVideoUpload: true,
            maxVideoSizeMb: 25,
            maxImageSizeMb: 5,
            maxDocSizeMb: 10,
            allowExternalEmbeds: true,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [adminRequest]);

  const loadVideoLibrary = useCallback(async () => {
    setLoadingLibrary(true);
    try {
      const res = await adminRequest<{ items: VideoMediaAsset[] }>(
        "/admin/media/library?type=video&take=40",
      );
      setVideoItems(res.items || []);
    } catch (err) {
      showErrorToast(err, "Gagal memuat pustaka video.");
    } finally {
      setLoadingLibrary(false);
    }
  }, [adminRequest, showErrorToast]);

  const handleOpenPicker = () => {
    setPickerOpen(true);
    void loadVideoLibrary();
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    const maxMb = policy?.maxVideoSizeMb ?? 25;
    if (policy && !policy.allowVideoUpload) {
      showToast(
        "Unggah video sedang dinonaktifkan di Pengaturan Sistem (Pengaman Media).",
        "error",
      );
      return;
    }
    if (file.size > maxMb * 1024 * 1024) {
      showToast(
        `Ukuran video (${formatMb(file.size)}) melebihi batas maksimal ${maxMb} MB.`,
        "error",
      );
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const uploaded = await adminRequest<{ url: string; originalName: string }>(
        "/admin/media/upload",
        {
          method: "POST",
          body: fd,
          isFormData: true,
        },
      );
      onChange(uploaded.url);
      showToast(`Video "${uploaded.originalName}" berhasil diunggah dan siap dipakai ulang.`);
    } catch (err) {
      showErrorToast(err, "Gagal mengunggah berkas video.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const uploadDisabled = policy !== null && !policy.allowVideoUpload;
  const maxMb = policy?.maxVideoSizeMb ?? 25;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          className={`text-xs font-medium ${
            isDark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {label}
        </label>
        {policy && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
              uploadDisabled
                ? "bg-amber-500/15 text-amber-600"
                : "bg-emerald-500/12 text-emerald-600"
            }`}
          >
            {uploadDisabled ? (
              <>
                <ShieldAlert className="h-3 w-3" />
                Unggah Video Dinonaktifkan (Pengaturan)
              </>
            ) : (
              <>
                <ShieldCheck className="h-3 w-3" />
                MP4 / WebM · Maks. {maxMb} MB
              </>
            )}
          </span>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="video/mp4,video/webm"
        onChange={(e) => void handleFileChange(e.target.files?.[0] || null)}
        className="hidden"
      />

      <div
        className={`rounded-2xl border p-3.5 ${
          isDark
            ? "border-white/10 bg-white/[0.02]"
            : "border-slate-200 bg-slate-50/70"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={uploading || uploadDisabled}
            onClick={() => fileRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0e1726] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1e293b] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            {uploading ? "Mengunggah Video..." : "Unggah Video Baru"}
          </button>

          <button
            type="button"
            onClick={handleOpenPicker}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isDark
                ? "border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/10"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Pilih dari Pustaka Video (Re-use)
          </button>

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Lepas Video
            </button>
          )}
        </div>

        {uploadDisabled && (
          <p className="mt-2 text-[11px] leading-relaxed text-amber-600">
            Pengaman Media aktif: unggahan video baru sedang dimatikan di menu
            Pengaturan Sistem. Anda tetap dapat memilih video lama dari Pustaka
            Video atau memakai Embed Instagram/YouTube.
          </p>
        )}

        {value && (
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200/70 bg-black">
            <video
              src={resolveMediaUrl(value)}
              controls
              playsInline
              preload="metadata"
              className="max-h-56 w-full"
            />
            <div className="flex items-center justify-between bg-slate-900 px-3 py-1.5 text-[11px] text-slate-300">
              <span className="truncate">{value}</span>
            </div>
          </div>
        )}
      </div>

      {/* Reusable Video Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setPickerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl overflow-hidden rounded-[26px] border shadow-2xl ${
              isDark
                ? "border-white/10 bg-[#15171b] text-white"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                isDark ? "border-white/10" : "border-slate-100"
              }`}
            >
              <div>
                <h4 className="text-sm font-bold">
                  Pustaka Video Sekolah (Siap Pakai Ulang)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Pilih video MP4/WebM yang sudah pernah diunggah agar hemat ruang penyimpanan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              {loadingLibrary ? (
                <p className="py-10 text-center text-xs text-slate-400">
                  Memuat daftar video...
                </p>
              ) : videoItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/60 py-12 text-center">
                  <Film className="h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-xs font-semibold">
                    Belum ada video di Pustaka Media.
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Unggah video MP4/WebM pertama Anda untuk dipakai ulang di berita maupun halaman lain.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {videoItems.map((vid) => {
                    const selected = value === vid.url;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => {
                          onChange(vid.url);
                          setPickerOpen(false);
                          showToast("Video dari Pustaka dipilih.");
                        }}
                        className={`flex cursor-pointer flex-col overflow-hidden rounded-2xl border p-2.5 text-left transition ${
                          selected
                            ? "border-emerald-500 ring-2 ring-emerald-500/20"
                            : isDark
                              ? "border-white/10 hover:border-white/25"
                              : "border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                          <video
                            src={resolveMediaUrl(vid.url)}
                            preload="metadata"
                            muted
                            className="h-full w-full object-cover"
                          />
                          {selected && (
                            <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <p className="mt-2 truncate text-xs font-semibold">
                          {vid.originalName}
                        </p>
                        <p className="text-[10.5px] text-slate-400">
                          {formatMb(vid.sizeBytes)} · folder {vid.folder}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
