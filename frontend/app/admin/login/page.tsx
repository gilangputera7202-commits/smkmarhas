"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  PenLine,
  ShieldCheck,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAdmin } from "@/lib/admin-context";

function StepItem({
  number,
  text,
  active,
}: {
  number: number;
  text: string;
  active: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-sm font-medium transition-all duration-300 ${
        active
          ? "border border-white bg-white text-[#0d1117] shadow-lg"
          : "bg-[#1A1A1A]/85 text-white/90 backdrop-blur-md"
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
          active ? "bg-[#0d1117] text-white" : "bg-white/12 text-white/50"
        }`}
      >
        {number}
      </span>
      <span className="truncate">{text}</span>
    </div>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isDark, toggleTheme, showToast } = useAdmin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Warm the /admin workspace bundle while operator types credentials so post-login navigation is instantaneous
  useEffect(() => {
    router.prefetch("/admin");
  }, [router]);

  const activePhase = submitting
    ? 3
    : email.trim().length > 0 || password.length > 0
      ? 2
      : 1;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setStatusMsg({
        type: "error",
        text: "Email dan kata sandi wajib diisi.",
      });
      return;
    }

    setStatusMsg(null);
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: res.error || "Kredensial tidak valid.",
      });
      return;
    }

    setStatusMsg({
      type: "success",
      text: "Otorisasi berhasil. Mengarahkan ke ruang kerja...",
    });
    showToast("Selamat datang kembali di Dashboard SMK Marhas.");
    router.replace("/admin");
  };

  const quickFill = (role: "super" | "humas") => {
    setStatusMsg(null);
    if (role === "super") {
      setEmail("admin@smkmarhas.sch.id");
      setPassword("MarhasUnggul#2027!");
    } else {
      setEmail("humas@smkmarhas.sch.id");
      setPassword("MarhasHumas#2027!");
    }
  };

  return (
    <main
      className={`flex min-h-[100dvh] w-full flex-col items-center justify-center p-3 font-sans antialiased transition-colors duration-300 sm:p-4 lg:h-screen lg:flex-row lg:overflow-hidden ${
        isDark
          ? "bg-black text-white selection:bg-white/25"
          : "bg-[#f2f4ef] text-[#14202f] selection:bg-[#14202f]/15"
      }`}
    >
      {/* Left Column - Full-Bleed Minimalist Visual Showcase (Himtech AuthPage Pattern) */}
      <section className="relative hidden h-full w-[52%] flex-col items-center justify-end overflow-hidden rounded-3xl px-12 pb-24 shadow-2xl lg:flex">
        <img
          src="/images/hero-marhas-bg.webp"
          alt="Kampus SMK Marhas Margahayu"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090d16]/90 via-[#090d16]/45 to-[#090d16]/20"
        />

        <div className="relative z-10 w-full max-w-xs space-y-8">
          {/* Minimal Brand Mark */}
          <div className="flex items-center gap-2.5">
            <img
              src="/images/logo-marhas.webp"
              alt="SMK Marhas"
              className="h-7 w-7 object-contain"
            />
            <span className="text-lg font-semibold tracking-tight text-white">
              SMK Marhas
            </span>
          </div>

          {/* Clean Heading */}
          <div className="space-y-2">
            <h1 className="font-[family-name:var(--font-bricolage)] text-4xl font-medium tracking-tight text-white">
              Portal Redaksi
            </h1>
            <p className="text-sm leading-relaxed text-white/65">
              Ikuti 3 langkah cepat untuk mengelola konten resmi sekolah.
            </p>
          </div>

          {/* 3 Interactive Phase Steps */}
          <div className="space-y-3">
            <StepItem
              number={1}
              text="Pilih atau isi identitas operator"
              active={activePhase === 1}
            />
            <StepItem
              number={2}
              text="Verifikasi sesi keamanan JWT"
              active={activePhase === 2}
            />
            <StepItem
              number={3}
              text="Kelola konten live website"
              active={activePhase === 3}
            />
          </div>
        </div>
      </section>

      {/* Right Column - Centered Minimalist Form */}
      <section className="relative my-auto flex w-full max-w-[380px] flex-1 flex-col items-center justify-center px-2 py-4 sm:px-6 lg:my-0 lg:h-full lg:max-w-none lg:overflow-y-auto lg:px-12 xl:px-16">
        <div className="flex w-full max-w-[380px] flex-col justify-center">
          {/* Minimal Top Bar */}
          <div className="mb-7 flex w-full items-center justify-between">
            <Link
              href="/"
              className={`inline-flex items-center gap-2 text-xs font-medium transition-colors ${
                isDark
                  ? "text-white/50 hover:text-white"
                  : "text-[#14202f]/60 hover:text-[#14202f]"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Website</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Ubah tema halaman login"
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                  isDark
                    ? "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
                    : "bg-black/5 text-[#14202f]/70 hover:bg-black/10 hover:text-[#14202f]"
                }`}
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>

              <div className="flex items-center gap-1.5 lg:hidden">
                <img
                  src="/images/logo-marhas.webp"
                  alt="Logo"
                  className="h-4 w-4 object-contain"
                />
                <span className="text-xs font-semibold tracking-tight">
                  SMK Marhas
                </span>
              </div>
            </div>
          </div>

          <div className="w-full space-y-5">
            {/* Clean Minimal Header */}
            <div className="space-y-1.5">
              <h2
                className={`font-[family-name:var(--font-bricolage)] text-2xl font-semibold tracking-tight sm:text-3xl ${
                  isDark ? "text-white" : "text-[#14202f]"
                }`}
              >
                Selamat Datang
              </h2>
              <p
                className={`text-xs sm:text-sm ${
                  isDark ? "text-white/45" : "text-[#667587]"
                }`}
              >
                Masukkan kredensial operator untuk mengakses ruang kendali.
              </p>
            </div>

            {/* Minimalist Quick Demo Preset Buttons (matching Himtech SocialButton geometry) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => quickFill("super")}
                className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-medium transition hover:-translate-y-0.5 ${
                  isDark
                    ? "border-white/12 bg-[#121212] text-white hover:border-white/25 hover:bg-[#1c1c1c]"
                    : "border-[#14202f]/14 bg-white text-[#14202f] shadow-2xs hover:border-[#14202f]/28 hover:bg-[#f7f8f4]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#009B4C]" />
                <span>Super Admin</span>
              </button>

              <button
                type="button"
                onClick={() => quickFill("humas")}
                className={`flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-medium transition hover:-translate-y-0.5 ${
                  isDark
                    ? "border-white/12 bg-[#121212] text-white hover:border-white/25 hover:bg-[#1c1c1c]"
                    : "border-[#14202f]/14 bg-white text-[#14202f] shadow-2xs hover:border-[#14202f]/28 hover:bg-[#f7f8f4]"
                }`}
              >
                <PenLine className="h-3.5 w-3.5 text-[#2563eb]" />
                <span>Redaksi Humas</span>
              </button>
            </div>

            {/* Minimal Hairline Divider */}
            <div className="relative flex items-center justify-center py-0.5">
              <div
                className={`w-full border-t ${
                  isDark ? "border-white/10" : "border-[#14202f]/12"
                }`}
              />
              <span
                className={`absolute px-3 text-[11px] font-medium tracking-widest uppercase ${
                  isDark
                    ? "bg-black text-white/40"
                    : "bg-[#f2f4ef] text-[#14202f]/45"
                }`}
              >
                Atau
              </span>
            </div>

            {/* Status Feedback Alert */}
            {statusMsg && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                  statusMsg.type === "error"
                    ? isDark
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                    : isDark
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                {statusMsg.type === "error" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Minimalist Form Inputs (Himtech InputGroup style) */}
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="space-y-3.5"
              noValidate
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className={`block text-sm font-medium ${
                    isDark ? "text-white" : "text-[#14202f]"
                  }`}
                >
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setStatusMsg(null);
                    setEmail(e.target.value);
                  }}
                  placeholder="admin@smkmarhas.sch.id"
                  className={`h-11 w-full rounded-xl px-4 text-sm transition outline-none ${
                    isDark
                      ? "border border-white/12 bg-[#141414] text-white placeholder:text-white/25 focus:border-white/50 focus:ring-2 focus:ring-white/10"
                      : "border border-[#14202f]/16 bg-white text-[#14202f] shadow-2xs placeholder:text-[#667587]/50 focus:border-[#14202f]/50 focus:ring-2 focus:ring-[#14202f]/10"
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className={`block text-sm font-medium ${
                      isDark ? "text-white" : "text-[#14202f]"
                    }`}
                  >
                    Kata Sandi
                  </label>
                  <span
                    className={`text-[11px] ${
                      isDark ? "text-white/35" : "text-[#667587]"
                    }`}
                  >
                    Argon2id · HttpOnly
                  </span>
                </div>

                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setStatusMsg(null);
                      setPassword(e.target.value);
                    }}
                    placeholder="Masukkan kata sandi"
                    className={`h-11 w-full rounded-xl pr-11 pl-4 text-sm transition outline-none ${
                      isDark
                        ? "border border-white/12 bg-[#141414] text-white placeholder:text-white/25 focus:border-white/50 focus:ring-2 focus:ring-white/10"
                        : "border border-[#14202f]/16 bg-white text-[#14202f] shadow-2xs placeholder:text-[#667587]/50 focus:border-[#14202f]/50 focus:ring-2 focus:ring-[#14202f]/10"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className={`absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 transition-colors ${
                      isDark
                        ? "text-white/40 hover:text-white"
                        : "text-[#14202f]/45 hover:text-[#14202f]"
                    }`}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:h-12 ${
                  isDark
                    ? "bg-white text-black hover:bg-white/90"
                    : "bg-[#0d1117] text-white shadow-[0_6px_20px_rgba(13,17,23,0.16)] hover:bg-[#1f2937]"
                }`}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? "Memproses..." : "Masuk ke Dashboard"}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
