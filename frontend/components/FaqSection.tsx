"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import JsonLd from "@/components/JsonLd";
import { fetchHomeBundle } from "@/lib/home-bundle";

type FaqItem = {
  question: string;
  answer: string;
};

const MARHAS_FAQS: FaqItem[] = [
  {
    question: "Bagaimana cara mendaftar SPMB 2027 di SMK Marhas Margahayu?",
    answer:
      "Calon peserta didik dapat menekan tombol Daftar SPMB pada halaman utama untuk mengisi formulir pendaftaran awal, atau datang langsung ke sekretariat SPMB di kampus SMK Marhas Margahayu untuk verifikasi berkas dan tes minat bakat.",
  },
  {
    question: "Apa saja program keahlian unggulan yang tersedia di SMK Marhas?",
    answer:
      "Sebagai SMK Pusat Keunggulan, kami berfokus pada dua jurusan siap industri: Pengembangan Perangkat Lunak dan Gim (PPLG) serta Teknik Mesin Plus Otomotif dengan kurikulum sinkronisasi dunia usaha.",
  },
  {
    question: "Apakah tersedia jalur prestasi dan keringanan biaya pendidikan?",
    answer:
      "Ya, SMK Marhas membuka jalur prestasi akademik maupun non-akademik bagi lulusan SMP/MTs berprestasi beserta program keringanan biaya pendaftaran pada gelombang pertama.",
  },
  {
    question: "Bagaimana dukungan sekolah untuk penyaluran kerja dan magang (PKL)?",
    answer:
      "Melalui unit Bursa Kerja Khusus (BKK), siswa dibekali pelatihan budaya kerja 5R, sertifikasi kompetensi BNSP, penempatan PKL di perusahaan mitra nasional, hingga seleksi rekrutmen kerja langsung di kampus.",
  },
  {
    question: "Apakah lulusan SMK Marhas tetap bisa melanjutkan kuliah ke perguruan tinggi?",
    answer:
      "Tentu. Selain siap langsung bekerja di industri maupun berwirausaha, lulusan SMK Marhas juga dibekali pendampingan akademik untuk melanjutkan ke perguruan tinggi negeri dan politeknik vokasi melalui jalur SNBP, SNBT, maupun mandiri.",
  },
];

const TEAM_AVATARS = [
  { src: "/images/kepsek-cutout.webp", alt: "Kepala Sekolah SMK Marhas" },
  { src: "/images/model-left.webp", alt: "Duta Siswa SMK Marhas" },
  { src: "/images/model-right.webp", alt: "Tim Humas Siswa SMK Marhas" },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [faqs, setFaqs] = useState<FaqItem[]>(MARHAS_FAQS);

  useEffect(() => {
    let active = true;
    void fetchHomeBundle().then((bundle) => {
      const data = bundle?.faqs;
      if (active && data && data.length > 0) {
        setFaqs(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      aria-label="Pertanyaan yang Sering Diajukan"
      className="cv-auto w-full py-18 text-[#0d261c] sm:py-24 lg:py-28"
      style={{
        background:
          "linear-gradient(180deg, #eef7f2 0%, #ddf1e6 55%, #c5e6d5 100%)",
      }}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }}
      />
      <div className="mx-auto max-w-[1260px] px-6 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Heading + Subtitle + Avatar Support Card */}
          <div className="flex flex-col items-start gap-5 lg:col-span-5">
            <h2 className="font-display text-[clamp(32px,3.8vw,48px)] font-semibold leading-[1.12] tracking-tight text-[#0d261c]">
              Pertanyaan yang sering diajukan
            </h2>
            <p className="max-w-[380px] text-base font-medium leading-[1.45] text-[#0d261c]/75">
              Jawaban cepat untuk membantu Anda memahami informasi pendaftaran,
              jurusan, dan program kerja SMK Marhas Margahayu.
            </p>

            {/* Support Card blending with Testimonial white-card aesthetic */}
            <div className="mt-3 flex w-full flex-col items-start gap-6 rounded-[30px] border border-white/92 bg-white/96 p-7 shadow-[0_20px_50px_rgba(10,30,68,0.09)] sm:p-10">
              {/* Top: Overlapping Avatars + "+" + Accent Badge */}
              <div className="flex items-center gap-2.5">
                <div className="flex items-center pr-1">
                  {TEAM_AVATARS.map((avatar, i) => (
                    <div
                      key={avatar.src}
                      className={`h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-[#eef7f2] shadow-sm ${
                        i > 0 ? "-ml-2.5" : ""
                      }`}
                    >
                      <img
                        src={avatar.src}
                        width={48}
                        height={48}
                        alt={avatar.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ))}
                </div>

                <span className="text-base font-semibold text-[#0d261c]">+</span>

                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-sm"
                  style={{
                    background: "linear-gradient(135deg, #0f6e47, #eab308)",
                  }}
                >
                  Kamu
                </div>
              </div>

              {/* Bottom: CTA Heading + Description + Pill Button */}
              <div className="flex w-full flex-col items-start gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-semibold tracking-tight text-[#0d261c]">
                    Masih punya pertanyaan?
                  </h3>
                  <p className="text-sm font-medium leading-relaxed text-[#42574d]">
                    Hubungi kami, tim panitia SPMB dan humas siap membimbing
                    Anda.
                  </p>
                </div>

                <Link
                  href="/kontak"
                  className="group inline-flex rounded-full border border-slate-300/85 bg-white/75 p-0.5 transition hover:scale-[1.02]"
                >
                  <span
                    className="inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-[inset_2px_2px_6px_rgba(255,255,255,0.22),0_10px_22px_rgba(11,35,64,0.22)]"
                    style={{
                      background:
                        "linear-gradient(90deg, #0d261c 0%, #0f6e47 58%, #158053 100%)",
                    }}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0d261c] transition-transform duration-300 group-hover:rotate-45">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        className="h-3 w-3 -rotate-45"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </span>
                    <span>Hubungi Tim Kami</span>
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Accordions */}
          <div className="flex w-full flex-col gap-4 lg:col-span-7">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`w-full rounded-[20px] border transition-all duration-200 ${
                    isOpen
                      ? "border-[#86efac] bg-white shadow-[0_14px_34px_rgba(10,30,68,0.08)]"
                      : "border-white/92 bg-white/68 hover:bg-white/92"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="text-[15px] font-semibold leading-snug text-[#0d261c] sm:text-base">
                      {faq.question}
                    </span>

                    {/* Circular "+" -> "×" toggle badge */}
                    <span
                      aria-hidden="true"
                      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? "rotate-45 bg-[#0f6e47]"
                          : "bg-[#fef9c3]"
                      }`}
                    >
                      <span
                        className={`h-0.5 w-3.5 rounded-full transition-colors ${
                          isOpen ? "bg-[#fde047]" : "bg-[#0f6e47]"
                        }`}
                      />
                      <span
                        className={`absolute h-3.5 w-0.5 rounded-full transition-colors ${
                          isOpen ? "bg-[#fde047]" : "bg-[#0f6e47]"
                        }`}
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                      <p className="text-sm leading-relaxed text-[#42574d] sm:text-[15px]">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
