"use client";

import { X } from "lucide-react";
import { useCallback, useEffect } from "react";
import { useAdmin } from "@/lib/admin-context";

export default function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-xl",
  confirmClose = false,
  confirmCloseMessage = "Perubahan yang sedang Anda ketik pada formulir ini belum disimpan dan akan hilang jika ditutup.",
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
  confirmClose?: boolean;
  confirmCloseMessage?: string;
}) {
  const { isDark, confirmAction, confirmDialog } = useAdmin();

  const requestSafeClose = useCallback(async () => {
    if (!confirmClose) {
      onClose();
      return;
    }
    const accepted = await confirmAction({
      badgeText: "Perubahan Belum Disimpan",
      title: "Batalkan pengeditan dan tutup formulir?",
      description: confirmCloseMessage,
      confirmLabel: "Ya, Tutup Formulir",
      cancelLabel: "Lanjut Mengedit",
      tone: "warning",
    });
    if (accepted) {
      onClose();
    }
  }, [confirmAction, confirmClose, confirmCloseMessage, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirmDialog) {
        void requestSafeClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, confirmDialog, requestSafeClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={() => void requestSafeClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[88vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[28px] border ${
          isDark
            ? "border-white/10 bg-[#16191f] text-white shadow-2xl"
            : "border-slate-200/70 bg-white text-[#111315] shadow-[0_24px_60px_rgba(17,19,21,0.14)]"
        }`}
      >
        <div
          className={`flex items-start justify-between gap-4 border-b px-6 py-4 ${
            isDark ? "border-white/[0.08]" : "border-slate-100"
          }`}
        >
          <div>
            <h3 className="font-[family-name:var(--font-bricolage)] text-base font-bold tracking-tight sm:text-lg">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void requestSafeClose()}
            aria-label="Tutup modal"
            className={`cursor-pointer rounded-full p-2 transition ${
              isDark
                ? "bg-white/[0.06] text-slate-300 hover:bg-white/12 hover:text-white"
                : "bg-[#f4f5f3] text-slate-500 hover:bg-slate-200/70 hover:text-[#111315]"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
