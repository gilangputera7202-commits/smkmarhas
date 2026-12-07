"use client";

import {
  Bold,
  Check,
  Eye,
  FolderOpen,
  Heading2,
  Heading3,
  HelpCircle,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  PenLine,
  Quote,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import RichContentRenderer from "@/components/RichContentRenderer";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export default function RichContentEditor({
  label,
  value,
  onChange,
  rows = 8,
  required = false,
  folder = "articles",
  placeholder = "Tulis isi artikel atau edaran di sini. Pisahkan paragraf dengan Enter 2x. Klik 'Sisipkan Foto' di bilah alat untuk menambah gambar di tengah tulisan.",
}: {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  rows?: number;
  required?: boolean;
  folder?: string;
  placeholder?: string;
}) {
  const { adminRequest, isDark, showErrorToast, showToast } = useAdmin();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const savedSelectionRef = useRef<{ start: number; end: number } | null>(null);

  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [showGuide, setShowGuide] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Inline Image Drawer State (replaces window.prompt)
  const [imagePanelOpen, setImagePanelOpen] = useState(false);
  const [pendingImageUrl, setPendingImageUrl] = useState("");
  const [pendingImageCaption, setPendingImageCaption] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Inline Link Drawer State (replaces window.prompt)
  const [linkPanelOpen, setLinkPanelOpen] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("https://");

  const captureSelection = () => {
    const el = textareaRef.current;
    if (el) {
      savedSelectionRef.current = {
        start: el.selectionStart ?? value.length,
        end: el.selectionEnd ?? value.length,
      };
    }
  };

  const insertTag = (before: string, after: string, fallbackText: string) => {
    const el = textareaRef.current;
    const sel =
      savedSelectionRef.current ??
      (el
        ? {
            start: el.selectionStart ?? value.length,
            end: el.selectionEnd ?? value.length,
          }
        : { start: value.length, end: value.length });

    const start = Math.min(sel.start, value.length);
    const end = Math.min(sel.end, value.length);
    const selected = value.slice(start, end) || fallbackText;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    savedSelectionRef.current = null;

    if (el) {
      window.requestAnimationFrame(() => {
        el.focus();
        const caret = start + before.length + selected.length + after.length;
        el.setSelectionRange(caret, caret);
      });
    }
  };

  const openImagePanel = () => {
    captureSelection();
    setLinkPanelOpen(false);
    setImagePanelOpen((prev) => !prev);
  };

  const openLinkPanel = () => {
    captureSelection();
    setImagePanelOpen(false);
    const el = textareaRef.current;
    if (el) {
      const selected = value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0);
      setLinkText(selected || "");
    }
    setLinkUrl("https://");
    setLinkPanelOpen((prev) => !prev);
  };

  const handleDirectImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await adminRequest<{ url: string }>("/admin/media/upload", {
        method: "POST",
        body: formData,
        isFormData: true,
      });
      setPendingImageUrl(res.url);
      showToast(
        "Foto berhasil diunggah (WebP). Tambahkan keterangan lalu klik Masukkan ke Artikel.",
      );
    } catch (err) {
      showErrorToast(err, "Gagal mengunggah foto ke artikel.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handlePickFromLibrary = (mediaUrl: string) => {
    setPendingImageUrl(mediaUrl);
    setPickerOpen(false);
    setImagePanelOpen(true);
  };

  const handleConfirmInsertImage = () => {
    if (!pendingImageUrl.trim()) return;
    const safeUrl = escapeHtmlAttr(pendingImageUrl.trim());
    const captionTrim = pendingImageCaption.trim();
    const safeAlt = escapeHtmlAttr(captionTrim || "Dokumentasi SMK Marhas");
    const figureHtml = captionTrim
      ? `\n\n<figure>\n  <img src="${safeUrl}" alt="${safeAlt}" />\n  <figcaption>${escapeHtmlText(captionTrim)}</figcaption>\n</figure>\n\n`
      : `\n\n<figure>\n  <img src="${safeUrl}" alt="${safeAlt}" />\n</figure>\n\n`;

    insertTag(figureHtml, "", "");
    setPendingImageUrl("");
    setPendingImageCaption("");
    setImagePanelOpen(false);
    showToast(
      "Foto berhasil disisipkan di artikel. Klik tab Pratinjau untuk melihat hasilnya.",
    );
  };

  const handleConfirmInsertLink = () => {
    const trimmedUrl = linkUrl.trim();
    if (!trimmedUrl || trimmedUrl === "https://") return;
    const safeHref = escapeHtmlAttr(trimmedUrl);
    const safeLabel = linkText.trim() || "Baca selengkapnya";
    insertTag(`<a href="${safeHref}">`, "</a>", safeLabel);
    setLinkPanelOpen(false);
    setLinkText("");
    setLinkUrl("https://");
  };

  const toolbarBtn = `inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition ${
    isDark
      ? "text-slate-300 hover:bg-white/10 hover:text-white"
      : "text-slate-600 hover:bg-slate-200/70 hover:text-[#111315]"
  }`;

  const inlineInputCls = `w-full rounded-xl border px-3 py-2 text-xs outline-none transition ${
    isDark
      ? "border-white/15 bg-black/30 text-white placeholder:text-slate-500 focus:border-[#d8f664]"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-slate-900"
  }`;

  return (
    <div className="space-y-2">
      {/* Header Row: Label + Help Toggle + Editor/Preview Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label
            className={`text-xs font-semibold ${
              isDark ? "text-slate-200" : "text-slate-800"
            }`}
          >
            {label}
          </label>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition ${
              showGuide
                ? isDark
                  ? "bg-[#d8f664]/20 text-[#d8f664]"
                  : "bg-sky-50 text-[#007cc3]"
                : isDark
                  ? "text-slate-400 hover:bg-white/10 hover:text-white"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <HelpCircle className="h-3 w-3" />
            Cara Format &amp; Sisipkan Foto
          </button>
        </div>

        <div
          className={`inline-flex rounded-full p-0.5 text-[11px] font-semibold ${
            isDark ? "bg-white/[0.06]" : "bg-[#f4f5f3]"
          }`}
        >
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition ${
              mode === "edit"
                ? isDark
                  ? "bg-[#d8f664] text-[#111315]"
                  : "bg-[#111315] text-white"
                : "text-slate-500"
            }`}
          >
            <PenLine className="h-3 w-3" />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition ${
              mode === "preview"
                ? isDark
                  ? "bg-[#d8f664] text-[#111315]"
                  : "bg-[#111315] text-white"
                : "text-slate-500"
            }`}
          >
            <Eye className="h-3 w-3" />
            Pratinjau
          </button>
        </div>
      </div>

      {/* Collapsible Friendly Tutorial Box for Non-Technical Admins */}
      {showGuide && (
        <div
          className={`rounded-2xl border p-3.5 text-[11.5px] leading-relaxed ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-slate-300"
              : "border-sky-200/80 bg-sky-50/70 text-slate-700"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p
              className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}
            >
              Panduan Singkat Menulis Blog &amp; Menyisipkan Foto di Tengah Artikel
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Tutup panduan"
              className="cursor-pointer rounded-md p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <ol className="mt-2 list-decimal space-y-1 pl-4">
            <li>
              <strong>Menambah foto di tengah tulisan (bisa lebih dari 1 foto):</strong>{" "}
              Letakkan kursor di antara paragraf, klik tombol{" "}
              <strong>Sisipkan Foto</strong>, lalu pilih{" "}
              <strong>Upload Foto Baru</strong> atau{" "}
              <strong>Pilih dari Pustaka Media</strong>. Isi keterangan foto
              (caption) bila perlu, lalu klik <strong>Masukkan ke Artikel</strong>.
            </li>
            <li>
              <strong>Membuat Subjudul, Tebal, Daftar, atau Kutipan:</strong>{" "}
              Blok teks yang ingin ditebalkan lalu klik tombol{" "}
              <strong>Tebal</strong> / <strong>Subjudul</strong> di bilah alat
              (atau ketik format Markdown seperti <code>## Subjudul</code> dan{" "}
              <code>**teks tebal**</code>, keduanya otomatis tampil rapi).
            </li>
            <li>
              <strong>Cek hasil sebelum simpan:</strong> Klik tab{" "}
              <strong>Pratinjau</strong> di kanan atas untuk memastikan foto,
              caption, dan huruf tebal sudah rapi persis seperti di halaman publik.
            </li>
          </ol>
        </div>
      )}

      <div
        className={`overflow-hidden rounded-2xl border ${
          isDark
            ? "border-white/10 bg-white/[0.03]"
            : "border-slate-200 bg-white"
        }`}
      >
        {/* Formatting Toolbar */}
        {mode === "edit" && (
          <div
            className={`flex flex-wrap items-center gap-1 border-b px-2.5 py-2 ${
              isDark
                ? "border-white/[0.08] bg-white/[0.03]"
                : "border-slate-100 bg-slate-50/90"
            }`}
          >
            <button
              type="button"
              title="Subjudul Utama (H2)"
              onClick={() => insertTag("\n<h2>", "</h2>\n", "Subjudul Bagian")}
              className={toolbarBtn}
            >
              <Heading2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Subjudul</span>
            </button>
            <button
              type="button"
              title="Subjudul Kecil (H3)"
              onClick={() => insertTag("\n<h3>", "</h3>\n", "Poin Pembahasan")}
              className={toolbarBtn}
            >
              <Heading3 className="h-3.5 w-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-300/60" />
            <button
              type="button"
              title="Tebal (Bold)"
              onClick={() => insertTag("<strong>", "</strong>", "teks tebal")}
              className={toolbarBtn}
            >
              <Bold className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Tebal</span>
            </button>
            <button
              type="button"
              title="Miring (Italic)"
              onClick={() => insertTag("<em>", "</em>", "teks miring")}
              className={toolbarBtn}
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-300/60" />
            <button
              type="button"
              title="Daftar Poin"
              onClick={() =>
                insertTag(
                  "\n<ul>\n  <li>",
                  "</li>\n  <li>Poin kedua</li>\n</ul>\n",
                  "Poin pertama",
                )
              }
              className={toolbarBtn}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Daftar Bernomor"
              onClick={() =>
                insertTag(
                  "\n<ol>\n  <li>",
                  "</li>\n  <li>Langkah kedua</li>\n</ol>\n",
                  "Langkah pertama",
                )
              }
              className={toolbarBtn}
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Kutipan (Blockquote)"
              onClick={() =>
                insertTag(
                  "\n<blockquote>",
                  "</blockquote>\n",
                  "Kutipan pernyataan narasumber atau kepala sekolah.",
                )
              }
              className={toolbarBtn}
            >
              <Quote className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Kutipan</span>
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-300/60" />
            <button
              type="button"
              title="Sisipkan Tautan"
              onClick={openLinkPanel}
              className={`${toolbarBtn} ${
                linkPanelOpen
                  ? isDark
                    ? "bg-white/15 text-white"
                    : "bg-slate-200 text-slate-900"
                  : ""
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Tautan</span>
            </button>

            {/* Prominent Inline Photo Button (Always labeled so admin immediately spots it!) */}
            <button
              type="button"
              title="Tambahkan foto dokumentasi di tengah isi artikel (bisa upload baru atau pilih dari Pustaka Media)"
              onClick={openImagePanel}
              className={`ml-auto inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold transition ${
                imagePanelOpen
                  ? isDark
                    ? "border-[#d8f664] bg-[#d8f664] text-[#111315]"
                    : "border-slate-900 bg-slate-900 text-white"
                  : isDark
                    ? "border-[#d8f664]/40 bg-[#d8f664]/10 text-[#d8f664] hover:bg-[#d8f664]/20"
                    : "border-sky-200 bg-sky-50 text-[#007cc3] hover:border-[#007cc3] hover:bg-[#007cc3] hover:text-white"
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Sisipkan Foto</span>
            </button>
          </div>
        )}

        {/* Inline Photo Insertion Panel (No ugly window.prompt!) */}
        {mode === "edit" && imagePanelOpen && (
          <div
            className={`space-y-3 border-b p-3.5 ${
              isDark
                ? "border-white/10 bg-white/[0.04]"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p
                  className={`text-xs font-bold ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Sisipkan Foto Dokumentasi di Dalam Artikel
                </p>
                <p className="text-[11px] text-slate-500">
                  Foto akan muncul tepat di posisi kursor tulisan lengkap dengan
                  keterangan (caption).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImagePanelOpen(false)}
                aria-label="Tutup panel sisipkan foto"
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleDirectImageUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                  isDark
                    ? "bg-[#d8f664] text-[#111315] hover:brightness-95"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {uploadingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {uploadingImage ? "Mengunggah..." : "1. Upload Foto Baru"}
              </button>

              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  isDark
                    ? "border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/10"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900"
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Atau Pilih dari Pustaka Media
              </button>
            </div>

            {pendingImageUrl && (
              <div
                className={`flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center ${
                  isDark
                    ? "border-white/10 bg-black/25"
                    : "border-slate-200 bg-white"
                }`}
              >
                <img
                  src={resolveMediaUrl(pendingImageUrl)}
                  alt="Pratinjau foto sisipan"
                  className="h-20 w-28 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                      2. Keterangan Foto / Caption (Opsional)
                    </label>
                    <input
                      type="text"
                      value={pendingImageCaption}
                      onChange={(e) => setPendingImageCaption(e.target.value)}
                      placeholder="Contoh: Prosesi pelepasan kontingen OPSI 2026 di lapangan sekolah"
                      className={inlineInputCls}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmInsertImage}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#007cc3] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#00649e]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      3. Masukkan Foto ke Artikel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingImageUrl("");
                        setPendingImageCaption("");
                      }}
                      className="cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      Ganti Foto
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Inline Link Panel (No ugly window.prompt!) */}
        {mode === "edit" && linkPanelOpen && (
          <div
            className={`space-y-2.5 border-b p-3.5 ${
              isDark
                ? "border-white/10 bg-white/[0.04]"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between">
              <p
                className={`text-xs font-bold ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Sisipkan Tautan (Link)
              </p>
              <button
                type="button"
                onClick={() => setLinkPanelOpen(false)}
                aria-label="Tutup panel tautan"
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="Teks yang tampil (mis. Portal SPMB)"
                className={inlineInputCls}
              />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://spmb.smkmarhas.sch.id/"
                className={inlineInputCls}
              />
            </div>
            <button
              type="button"
              onClick={handleConfirmInsertLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Check className="h-3.5 w-3.5" />
              Sisipkan Tautan
            </button>
          </div>
        )}

        {mode === "edit" ? (
          <textarea
            ref={textareaRef}
            rows={rows}
            required={required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onSelect={captureSelection}
            onBlur={captureSelection}
            placeholder={placeholder}
            className={`w-full resize-y bg-transparent px-3.5 py-3 text-xs leading-relaxed outline-none sm:text-[13px] ${
              isDark
                ? "text-white placeholder:text-slate-500"
                : "text-[#0e1726] placeholder:text-slate-400"
            }`}
          />
        ) : (
          <div className="min-h-[180px] bg-white p-5 text-[#0b2340]">
            {value.trim() ? (
              <RichContentRenderer content={value} />
            ) : (
              <p className="text-xs text-slate-400">
                Belum ada konten untuk dipratinjau.
              </p>
            )}
          </div>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        Tip: Klik{" "}
        <strong className={isDark ? "text-slate-300" : "text-slate-600"}>
          Sisipkan Foto
        </strong>{" "}
        untuk menambahkan foto dokumentasi tambahan di tengah artikel (bebas
        lebih dari 1 foto), lalu klik{" "}
        <strong className={isDark ? "text-slate-300" : "text-slate-600"}>
          Pratinjau
        </strong>{" "}
        untuk melihat tampilan akhir. Mendukung tombol bilah alat maupun
        Markdown (<code>## Subjudul</code>, <code>**tebal**</code>).
      </p>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handlePickFromLibrary}
        filterType="image"
      />
    </div>
  );
}
