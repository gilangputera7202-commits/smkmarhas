"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import BkkApplyForm from "@/components/BkkApplyForm";
import BkkPanduanChevron from "@/components/BkkPanduanChevron";
import EditorialSelect from "@/components/EditorialSelect";
import Navbar from "@/components/Navbar";
import ReusableEmbedShowcase from "@/components/ReusableEmbedShowcase";
import { API_BASE_URL, type ApiEnvelope, publicFetch, resolveMediaUrl } from "@/lib/api";

type BkkPosterCategory = "LOWONGAN" | "MAGANG" | "CAMPUS_HIRING" | "INFO_BKK";

interface BkkPosterItem {
  id: string;
  title: string;
  companyName: string;
  category: BkkPosterCategory;
  imageUrl: string;
  caption?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
}

const POSTER_CATEGORY_LABEL: Record<BkkPosterCategory, string> = {
  LOWONGAN: "Lowongan Kerja",
  MAGANG: "Program Magang",
  CAMPUS_HIRING: "Campus Hiring",
  INFO_BKK: "Info BKK",
};

const FALLBACK_BKK_POSTERS: BkkPosterItem[] = [
  {
    id: "fallback-ingoude-admin",
    title: "Staff Administrasi",
    companyName: "Ingoude Company",
    category: "LOWONGAN",
    imageUrl: "/images/bkk-posters/ingoude-staff-administrasi.webp",
    caption:
      "Terbuka untuk lulusan SMA/SMK, teliti, disiplin, dan komunikatif. Pengiriman CV dilakukan melalui kanal resmi pada poster.",
    linkUrl: "#lowongan",
  },
  {
    id: "fallback-borcelle-multi",
    title: "Rekrutmen Multi Bidang",
    companyName: "Borcelle",
    category: "LOWONGAN",
    imageUrl: "/images/bkk-posters/borcelle-lowongan-dibuka.webp",
    caption:
      "Posisi tersedia untuk bidang Pemasaran, Produksi & Barang, Akuntansi, dan Teknologi Digital.",
    linkUrl: "#lowongan",
  },
  {
    id: "fallback-warner-magang",
    title: "Magang Kreatif & Digital (Jan - Mar 2027)",
    companyName: "Warner & Spencer",
    category: "MAGANG",
    imageUrl: "/images/bkk-posters/warner-spencer-magang.webp",
    caption:
      "Posisi Graphic Designer, Web Designer, Marketing, dan Video Editor lengkap dengan mentoring serta sertifikat magang.",
    linkUrl: "#lowongan",
  },
  {
    id: "fallback-staff-admin-okt",
    title: "Staff Administrasi Kantor",
    companyName: "Mitra Administrasi Industri",
    category: "LOWONGAN",
    imageUrl: "/images/bkk-posters/orange-staff-administrasi.webp",
    caption:
      "Pengelolaan arsip dokumen kantor, laporan berkala, dan input sistem. Batas pengiriman lamaran 25 Oktober 2027.",
    linkUrl: "#lowongan",
  },
];

interface TrackedApplication {
  trackingCode: string;
  applicantName: string;
  major: string;
  batchClass: string | null;
  status: "NEW" | "REVIEWING" | "INTERVIEW" | "ACCEPTED" | "REJECTED";
  adminNotes: string | null;
  hasCv: boolean;
  createdAt: string;
  updatedAt: string;
  job: {
    slug: string;
    title: string;
    companyName: string;
    location: string;
    jobType: string;
  };
}

const STATUS_STEPS: Array<{
  key: "NEW" | "REVIEWING" | "INTERVIEW" | "FINAL";
  label: string;
}> = [
  { key: "NEW", label: "Lamaran Diterima" },
  { key: "REVIEWING", label: "Verifikasi Berkas" },
  { key: "INTERVIEW", label: "Jadwal Seleksi" },
  { key: "FINAL", label: "Hasil Akhir" },
];

type JobMajor = "Semua" | "PPLG" | "Teknik Mesin";
type JobType = "Semua" | "Full-Time" | "Magang / PKL";

type JobVacancy = {
  id: string;
  title: string;
  company: string;
  logo: string;
  major: Exclude<JobMajor, "Semua"> | "Semua Jurusan";
  type: Exclude<JobType, "Semua">;
  location: string;
  cityTag: string;
  deadline: string;
  quota: string;
  salaryRange: string;
  skills: string[];
  summary: string;
  requirements: string[];
  documents: string[];
  urgent?: boolean;
};

const MAJOR_FILTERS: JobMajor[] = ["Semua", "PPLG", "Teknik Mesin"];
const TYPE_FILTERS: JobType[] = ["Semua", "Full-Time", "Magang / PKL"];
const CITY_FILTERS = ["Semua Lokasi", "Bandung", "Karawang", "Bekasi"] as const;

const JOB_VACANCIES: JobVacancy[] = [
  {
    id: "toyota-operator-cnc",
    title: "Operator Produksi & Pemesinan CNC",
    company: "PT Toyota Motor Manufacturing Indonesia",
    logo: "/images/partners/toyota.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Karawang, Jawa Barat",
    cityTag: "Karawang",
    deadline: "15 Des 2026",
    quota: "25 Kandidat",
    salaryRange: "UMR Karawang + Tunjangan",
    skills: ["CNC", "Gambar Teknik", "Mikrometer", "K3 Industri"],
    summary:
      "Mengoperasikan mesin produksi presisi dan melakukan inspeksi kualitas komponen mesin otomotif sesuai standar manufaktur.",
    requirements: [
      "Lulusan atau siswa tingkat akhir SMK jurusan Teknik Mesin / Otomotif",
      "Mampu membaca gambar teknik dan menggunakan alat ukur mikrometer & jangka sorong",
      "Sehat jasmani, tidak buta warna, dan siap bekerja sistem shift",
      "Memiliki sertifikat uji kompetensi keahlian menjadi nilai tambah",
    ],
    documents: [
      "CV & Surat Lamaran Terbaru",
      "Fotokopi Ijazah / SKL atau Raport Semester 1-5",
      "Fotokopi KTP / Kartu Pelajar & KK",
      "Sertifikat Uji Kompetensi (jika ada)",
    ],
    urgent: true,
  },
  {
    id: "asus-junior-frontend",
    title: "Junior Web & Support Engineer",
    company: "ASUS Indonesia (Regional Technical Team)",
    logo: "/images/partners/asus.svg",
    major: "PPLG",
    type: "Full-Time",
    location: "Bandung / Jakarta",
    cityTag: "Bandung",
    deadline: "20 Des 2026",
    quota: "8 Kandidat",
    salaryRange: "Kompetitif + BPJS",
    skills: ["TypeScript", "Next.js", "REST API", "Git"],
    summary:
      "Mendukung pengembangan aplikasi internal layanan purna jual serta pemeliharaan sistem berbasis web modern.",
    requirements: [
      "Lulusan SMK jurusan PPLG / RPL dengan portofolio proyek web",
      "Memahami dasar HTML, CSS, JavaScript/TypeScript, serta REST API",
      "Terbiasa menggunakan Git dan mampu bekerja kolaboratif dalam tim",
      "Komunikatif dan teliti dalam dokumentasi sistem",
    ],
    documents: [
      "CV & Tautan Portofolio / GitHub",
      "Fotokopi Ijazah / SKL",
      "Sertifikat PKL / LKS (jika ada)",
    ],
    urgent: true,
  },
  {
    id: "honda-teknisi-servis",
    title: "Teknisi Servis & Diagnostik Injeksi",
    company: "Astra Honda Motor Authorized Network",
    logo: "/images/partners/honda.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Bandung Raya",
    cityTag: "Bandung",
    deadline: "18 Des 2026",
    quota: "15 Kandidat",
    salaryRange: "Gaji Pokok + Insentif Servis",
    skills: ["PGM-FI", "Kelistrikan Motor", "Servis Berkala"],
    summary:
      "Menangani perawatan berkala, pemeriksaan sistem kelistrikan, serta diagnostik mesin injeksi sepeda motor Honda.",
    requirements: [
      "Lulusan SMK Teknik Mesin Plus Otomotif",
      "Menguasai dasar perawatan berkala dan sistem kelistrikan kendaraan",
      "Disiplin, jujur, dan mengutamakan standar keselamatan kerja bengkel",
    ],
    documents: [
      "CV & Surat Lamaran",
      "Fotokopi Ijazah / Transkrip Nilai",
      "SKCK Aktif & Surat Keterangan Sehat",
    ],
  },
  {
    id: "cisco-network-it-support",
    title: "IT Support & Infrastructure Junior",
    company: "Cisco Partner Network Indonesia",
    logo: "/images/partners/cisco.svg",
    major: "PPLG",
    type: "Full-Time",
    location: "Bandung, Jawa Barat",
    cityTag: "Bandung",
    deadline: "28 Des 2026",
    quota: "6 Kandidat",
    salaryRange: "UMR Bandung + Sertifikasi",
    skills: ["Networking LAN", "Troubleshooting", "Linux / Windows"],
    summary:
      "Menangani pemeliharaan perangkat keras kantor, manajemen jaringan lokal, serta troubleshooting sistem pengguna.",
    requirements: [
      "Lulusan atau kelas XII SMK PPLG dengan minat infrastruktur IT",
      "Memahami konfigurasi jaringan dasar LAN/Wi-Fi dan sistem operasi",
      "Siap mengikuti pelatihan sertifikasi teknis bersama mentor",
    ],
    documents: [
      "CV Terbaru",
      "Fotokopi Raport / Ijazah",
      "Sertifikat Pelatihan / PKL",
    ],
  },
  {
    id: "bosch-maintenance-intern",
    title: "Peserta PKL / Magang Teknisi Manufaktur",
    company: "Bosch Automotive & Industrial",
    logo: "/images/partners/bosch.svg",
    major: "Teknik Mesin",
    type: "Magang / PKL",
    location: "Cikarang, Bekasi",
    cityTag: "Bekasi",
    deadline: "10 Jan 2027",
    quota: "12 Siswa",
    salaryRange: "Uang Saku + Sertifikat Resmi",
    skills: ["Maintenance", "Quality Control", "5R & K3"],
    summary:
      "Program magang terstruktur untuk siswa aktif kelas XI/XII dalam perawatan mesin industri dan kendali mutu.",
    requirements: [
      "Siswa aktif SMK Marhas Margahayu jurusan Teknik Mesin Plus Otomotif",
      "Memiliki rekomendasi sekolah dan catatan kehadiran sangat baik",
      "Mematuhi prosedur K3 pabrik dengan ketat",
    ],
    documents: [
      "Surat Pengantar PKL Sekolah",
      "CV Singkat & Fotokopi Raport",
      "Surat Izin Orang Tua / Wali",
    ],
  },
  {
    id: "lenovo-qa-tester-intern",
    title: "Magang Software QA & Application Tester",
    company: "Lenovo Enterprise Partner Lab",
    logo: "/images/partners/lenovo.svg",
    major: "PPLG",
    type: "Magang / PKL",
    location: "Bandung (Hybrid)",
    cityTag: "Bandung",
    deadline: "05 Jan 2027",
    quota: "10 Siswa",
    salaryRange: "Uang Saku + Mentoring",
    skills: ["Manual QA", "Test Case", "Bug Tracking", "UI Check"],
    summary:
      "Melakukan pengujian fungsional aplikasi web dan mobile, pencatatan bug report, serta validasi antarmuka pengguna.",
    requirements: [
      "Siswa aktif kelas XI/XII jurusan PPLG SMK Marhas",
      "Teliti dalam menguji alur aplikasi dan menyusun laporan temuan bug",
      "Terbiasa mengoperasikan browser devtools dan spreadsheet",
    ],
    documents: ["CV & Contoh Proyek Sekolah", "Surat Rekomendasi Kaprog PPLG"],
  },
  {
    id: "mitsubishi-assembly-tech",
    title: "Teknisi Perakitan & Quality Control",
    company: "PT Mitsubishi Motors Krama Yudha Indonesia",
    logo: "/images/partners/mitsubishi.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Bekasi, Jawa Barat",
    cityTag: "Bekasi",
    deadline: "22 Des 2026",
    quota: "20 Kandidat",
    salaryRange: "UMR Bekasi + Makan & Transport",
    skills: ["Assembly Line", "QC Inspeksi", "Fisik Prima"],
    summary:
      "Bertanggung jawab pada lini perakitan komponen bodi serta pemeriksaan standar presisi akhir kendaraan.",
    requirements: [
      "Alumni SMK Teknik Mesin / Otomotif usia maksimal 21 tahun",
      "Tinggi badan minimal 165 cm dan kondisi fisik prima",
      "Lulus seleksi psikotes & wawancara teknis BKK SMK Marhas",
    ],
    documents: [
      "Berkas Lamaran Lengkap via BKK",
      "Fotokopi Ijazah / SKL",
      "Kartu Pencari Kerja (AK1)",
    ],
  },
  {
    id: "suzuki-body-machining",
    title: "Operator Bubut & Pengelasan Presisi",
    company: "PT Suzuki Indomobil Motor",
    logo: "/images/partners/suzuki.svg",
    major: "Teknik Mesin",
    type: "Full-Time",
    location: "Tambun, Bekasi",
    cityTag: "Bekasi",
    deadline: "30 Des 2026",
    quota: "16 Kandidat",
    salaryRange: "UMR Bekasi + Fasilitas Kerja",
    skills: ["Mesin Bubut", "Pengelasan MIG", "Presisi"],
    summary:
      "Mengoperasikan unit mesin perkakas konvensional maupun otomatis serta kontrol kualitas sambungan logam.",
    requirements: [
      "Lulusan SMK Teknik Mesin Plus Otomotif",
      "Berpengalaman praktik bubut atau las di bengkel sekolah",
      "Siap ditempatkan di area manufaktur Bekasi",
    ],
    documents: ["CV & Surat Lamaran", "Fotokopi Ijazah & SKCK"],
  },
];

const PARTNER_LOGOS = [
  { name: "Toyota", src: "/images/partners/toyota.svg" },
  { name: "Honda", src: "/images/partners/honda.svg" },
  { name: "Bosch", src: "/images/partners/bosch.svg" },
  { name: "Mitsubishi", src: "/images/partners/mitsubishi.svg" },
  { name: "Suzuki", src: "/images/partners/suzuki.svg" },
  { name: "Yamaha", src: "/images/partners/yamaha.svg" },
  { name: "ASUS", src: "/images/partners/asus.svg" },
  { name: "Cisco", src: "/images/partners/cisco.svg" },
  { name: "Intel", src: "/images/partners/intel.svg" },
  { name: "Lenovo", src: "/images/partners/lenovo.svg" },
];

const PLACEMENT_STEPS = [
  {
    step: "Langkah 1",
    title: "Pilih Lowongan & Isi Data",
    desc: "Cari posisi kerja atau PKL yang cocok dengan jurusanmu, lalu isi formulir singkat pendaftaran lewat BKK.",
    tone: "bg-sky-50 text-[#007cc3]",
  },
  {
    step: "Langkah 2",
    title: "Dibimbing Sebelum Seleksi",
    desc: "Tim BKK membantu mengecek berkas serta memberimu pembekalan psikotes dan latihan wawancara biar makin siap.",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    step: "Langkah 3",
    title: "Tes di Kampus & Mulai Bekerja",
    desc: "Ikuti seleksi langsung bersama HRD perusahaan mitra di SMK Marhas hingga siap bergabung di dunia industri.",
    tone: "bg-amber-50 text-amber-700",
  },
];

export default function BursaKerjaPage() {
  const [jobs, setJobs] = useState<JobVacancy[]>(JOB_VACANCIES);
  const [posters, setPosters] = useState<BkkPosterItem[]>(FALLBACK_BKK_POSTERS);
  const [activePoster, setActivePoster] = useState<BkkPosterItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMajor, setSelectedMajor] = useState<JobMajor>("Semua");
  const [selectedType, setSelectedType] = useState<JobType>("Semua");
  const [selectedCity, setSelectedCity] =
    useState<(typeof CITY_FILTERS)[number]>("Semua Lokasi");
  const [activeJob, setActiveJob] = useState<JobVacancy | null>(null);

  // Application status tracker state
  const [trackCode, setTrackCode] = useState("");
  const [trackWa, setTrackWa] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedResult, setTrackedResult] = useState<TrackedApplication | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    void Promise.all([
      publicFetch<
        Array<{
          slug: string;
          title: string;
          companyName: string;
          companyLogo: string | null;
          major: "SEMUA" | "PPLG" | "TEKNIK_MESIN";
          jobType: "FULL_TIME" | "MAGANG_PKL";
          location: string;
          cityTag: string;
          deadlineLabel: string;
          quota: string;
          salaryRange: string;
          skills: string[];
          summary: string;
          requirements: string[];
          documents: string[];
          isUrgent: boolean;
        }>
      >("/public/bkk-jobs"),
      publicFetch<BkkPosterItem[]>("/public/bkk-posters"),
    ]).then(([data, posterData]) => {
      if (!active) return;
      if (data && data.length > 0) {
        setJobs(
          data.map((d) => ({
            id: d.slug,
            title: d.title,
            company: d.companyName,
            logo: resolveMediaUrl(
              d.companyLogo || "/images/logo-marhas.webp",
            ),
            major:
              d.major === "PPLG"
                ? "PPLG"
                : d.major === "TEKNIK_MESIN"
                  ? "Teknik Mesin"
                  : "Semua Jurusan",
            type: d.jobType === "MAGANG_PKL" ? "Magang / PKL" : "Full-Time",
            location: d.location,
            cityTag: d.cityTag,
            deadline: d.deadlineLabel,
            quota: d.quota,
            salaryRange: d.salaryRange,
            skills: Array.isArray(d.skills) ? d.skills : [],
            summary: d.summary,
            requirements: Array.isArray(d.requirements) ? d.requirements : [],
            documents: Array.isArray(d.documents) ? d.documents : [],
            urgent: d.isUrgent,
          })),
        );
      }
      if (posterData && posterData.length > 0) {
        setPosters(
          posterData.slice(0, 10).map((p) => ({
            ...p,
            imageUrl: resolveMediaUrl(p.imageUrl),
          })),
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeJob && !activePoster) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveJob(null);
        setActivePoster(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeJob, activePoster]);

  const majorCounts = useMemo(
    () => ({
      Semua: jobs.length,
      PPLG: jobs.filter(
        (j) => j.major === "PPLG" || j.major === "Semua Jurusan",
      ).length,
      "Teknik Mesin": jobs.filter(
        (j) => j.major === "Teknik Mesin" || j.major === "Semua Jurusan",
      ).length,
    }),
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchMajor =
        selectedMajor === "Semua" ||
        job.major === selectedMajor ||
        job.major === "Semua Jurusan";
      const matchType = selectedType === "Semua" || job.type === selectedType;
      const matchCity =
        selectedCity === "Semua Lokasi" || job.cityTag === selectedCity;
      const matchSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));
      return matchMajor && matchType && matchCity && matchSearch;
    });
  }, [jobs, searchQuery, selectedMajor, selectedType, selectedCity]);

  const handleOpenJob = (job: JobVacancy) => {
    setActiveJob(job);
  };

  const handleTrackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim() || !trackWa.trim()) return;
    setTrackLoading(true);
    setTrackError(null);
    setTrackedResult(null);

    try {
      const qs = new URLSearchParams({
        code: trackCode.trim(),
        whatsapp: trackWa.trim(),
      });
      const res = await fetch(
        `${API_BASE_URL}/public/bkk-applications/track?${qs.toString()}`,
      );
      const json = (await res.json()) as ApiEnvelope<TrackedApplication>;
      if (!res.ok || !json.success) {
        setTrackError(
          json.message ||
            "Data lamaran tidak ditemukan. Periksa kode lamaran & nomor WhatsApp Anda.",
        );
        return;
      }
      setTrackedResult(json.data);
    } catch {
      setTrackError("Tidak dapat terhubung ke server BKK SMK Marhas.");
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0b2340]">
      <Navbar variant="hero" />

      {/* Top Hero Banner Band with Signature Sky Clouds, Left/Right Student Models & 4-10 Poster Showcase */}
      <section
        aria-label="Etalase Poster Lowongan Bursa Kerja"
        className="relative overflow-hidden border-b border-slate-200/80 bg-[#0a3c6b] pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-32"
      >
        {/* Main Marhas Pure Sky & Clouds Background */}
        <img
          src="/images/hero-sky-bg.webp"
          alt="Langit biru SMK Marhas Margahayu"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,34,66,0.44) 0%, rgba(10,60,107,0.16) 44%, rgba(255,255,255,0.52) 84%, rgba(255,255,255,0.98) 100%)",
          }}
        />

        {/* Left & Right Signature Student Models */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-10 hidden xl:left-2 xl:block 2xl:left-10"
        >
          <img
            src="/images/model-left.webp"
            alt="Siswi SMK Marhas Margahayu"
            decoding="async"
            className="h-[430px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.24)] 2xl:h-[500px]"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-10 hidden xl:right-2 xl:block 2xl:right-10"
        >
          <img
            src="/images/model-right.webp"
            alt="Siswi SMK Marhas Margahayu"
            decoding="async"
            className="h-[430px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.24)] 2xl:h-[500px]"
          />
        </div>

        {/* Concise 2-3 Line Header + 4-10 Clean Poster Grid */}
        <div className="relative z-20 mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[960px] 2xl:max-w-[1120px]">
          <div className="mx-auto max-w-2xl pb-7 text-center">
            <p className="text-[11px] font-bold tracking-[0.2em] text-white/90 uppercase drop-shadow-[0_1px_6px_rgba(6,22,44,0.45)]">
              Bursa Kerja Khusus SMK Marhas Margahayu
            </p>
            <h1 className="font-display mt-2 text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(6,22,44,0.45)] sm:text-4xl">
              Info Lowongan &amp; Magang Terbaru
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-white/95 drop-shadow-[0_1px_6px_rgba(6,22,44,0.4)] sm:text-sm">
              Penyaluran kerja dan magang resmi mitra industri, gratis tanpa biaya pendaftaran.
            </p>
          </div>

          {/* 4-10 Poster Grid inside Top Hero */}
          <div
            className={`grid grid-cols-2 gap-3.5 sm:gap-5 ${
              posters.length >= 9
                ? "md:grid-cols-4 xl:grid-cols-5"
                : posters.length >= 5
                  ? "md:grid-cols-3 lg:grid-cols-4"
                  : "md:grid-cols-4"
            }`}
          >
            {posters.map((poster, idx) => (
              <button
                key={poster.id}
                type="button"
                onClick={() => setActivePoster(poster)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left shadow-[0_12px_28px_rgba(6,22,44,0.16)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(6,22,44,0.22)]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100">
                  <img
                    src={poster.imageUrl}
                    alt={`${poster.title} - ${poster.companyName}`}
                    loading={idx < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between px-3.5 py-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      <span className="truncate text-[#007cc3]">
                        {poster.companyName}
                      </span>
                      <span className="shrink-0">
                        {POSTER_CATEGORY_LABEL[poster.category] || "Lowongan"}
                      </span>
                    </div>
                    <h2 className="font-display mt-1 line-clamp-2 text-xs font-bold leading-snug text-slate-900 group-hover:text-[#007cc3] sm:text-[13.5px]">
                      {poster.title}
                    </h2>
                  </div>
                  {poster.caption && (
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                      {poster.caption}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN VACANCIES BOARD */}
      <main id="lowongan" className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        {/* Friendly Intro & Filter Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
              Lowongan Tersedia{" "}
              <span className="ml-1 inline-flex items-center rounded-full bg-sky-50 px-3 py-0.5 text-sm font-semibold text-[#007cc3]">
                {filteredJobs.length} posisi
              </span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Pilih posisi yang sesuai dengan jurusanmu dan daftar langsung
              melalui BKK tanpa dipungut biaya.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <a
              href="#cek-lamaran"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#007cc3]/30 bg-sky-50 px-4 py-2 text-xs font-semibold text-[#007cc3] transition hover:bg-[#007cc3] hover:text-white"
            >
              Cek Status Lamaran Alumni &darr;
            </a>

            {(selectedMajor !== "Semua" ||
              selectedType !== "Semua" ||
              selectedCity !== "Semua Lokasi" ||
              searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMajor("Semua");
                  setSelectedType("Semua");
                  setSelectedCity("Semua Lokasi");
                  setSearchQuery("");
                }}
                className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-[#007cc3] transition hover:bg-sky-50"
              >
                Tampilkan Semua
              </button>
            )}
          </div>
        </div>

        {/* Soft Pill Filter Toolbar */}
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Rounded Jurusan Pill Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {MAJOR_FILTERS.map((major) => {
                const isActive = selectedMajor === major;
                return (
                  <button
                    key={major}
                    type="button"
                    onClick={() => setSelectedMajor(major)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                      isActive
                        ? "bg-[#007cc3] text-white shadow-sm"
                        : "bg-white text-slate-600 ring-1 ring-slate-200/80 hover:text-[#0b2340]"
                    }`}
                  >
                    <span>{major === "Semua" ? "Semua Jurusan" : major}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {majorCounts[major]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search + Type & City Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari posisi, mitra..."
                  aria-label="Cari lowongan kerja"
                  className="w-full rounded-full border border-slate-200 bg-white py-2 pr-4 pl-9 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:outline-none"
                />
              </div>

              <div className="flex items-center rounded-full bg-white p-1 ring-1 ring-slate-200/80">
                {TYPE_FILTERS.map((type) => {
                  const isActive = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isActive
                          ? "bg-sky-50 text-[#007cc3]"
                          : "text-slate-500 hover:text-[#0b2340]"
                      }`}
                    >
                      {type === "Semua" ? "Semua Tipe" : type}
                    </button>
                  );
                })}
              </div>

              <EditorialSelect
                label="Wilayah"
                value={selectedCity}
                onChange={(next) =>
                  setSelectedCity(next as (typeof CITY_FILTERS)[number])
                }
                options={CITY_FILTERS.map((city) => ({
                  value: city,
                  label: city,
                }))}
              />
            </div>
          </div>
        </div>

        {/* Friendly 2-Column Job Cards Grid */}
        {filteredJobs.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-dashed border-slate-300 bg-slate-50/60 px-6 py-16 text-center">
            <p className="text-base font-semibold text-[#0b2340]">
              Belum ada lowongan yang sesuai dengan pilihanmu.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba ganti kata kunci atau tampilkan semua jurusan dulu.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedMajor("Semua");
                setSelectedType("Semua");
                setSelectedCity("Semua Lokasi");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full bg-[#007cc3] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0069a6]"
            >
              Tampilkan Semua Lowongan
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                onClick={() => handleOpenJob(job)}
                className="group flex cursor-pointer flex-col justify-between rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#007cc3]/40 hover:shadow-[0_18px_38px_rgba(0,124,195,0.10)]"
              >
                <div>
                  {/* Card Top Row: Company Logo + Friendly Status Badges */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50/80 px-2.5">
                        <img
                          src={job.logo}
                          alt={job.company}
                          loading="lazy"
                          decoding="async"
                          className="h-6 w-auto max-w-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#0b2340]">
                          {job.company}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className="h-3 w-3 text-[#007cc3]"
                            aria-hidden="true"
                          >
                            <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
                            <circle cx="12" cy="11" r="2" />
                          </svg>
                          {job.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {job.urgent && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                          Prioritas
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          job.type === "Full-Time"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-sky-50 text-[#007cc3]"
                        }`}
                      >
                        {job.type}
                      </span>
                    </div>
                  </div>

                  {/* Role Headline & Warm Description */}
                  <h3 className="mt-4 text-lg font-bold leading-snug text-[#0b2340] transition-colors group-hover:text-[#007cc3] sm:text-xl">
                    {job.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {job.summary}
                  </p>

                  {/* Friendly Pastel Major & Skill Chips */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        job.major === "PPLG"
                          ? "bg-sky-50 text-[#007cc3]"
                          : "bg-orange-50 text-orange-700"
                      }`}
                    >
                      {job.major}
                    </span>
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Friendly Bottom Bar with Readable Meta Pills & Inviting CTA */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#0b2340]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3.5 w-3.5 text-emerald-600"
                        aria-hidden="true"
                      >
                        <rect width="20" height="14" x="2" y="5" rx="2" />
                        <path d="M2 10h20" />
                      </svg>
                      {job.salaryRange}
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3 w-3"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      Tutup {job.deadline} &bull; {job.quota}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/bursa-kerja/${job.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#007cc3] hover:text-[#007cc3]"
                    >
                      Halaman Detail &#8599;
                    </Link>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-2 text-xs font-semibold text-[#007cc3] transition-colors group-hover:bg-[#007cc3] group-hover:text-white">
                      Lamar Cepat
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Cek Status Lamaran Alumni Panel */}
        <section
          id="cek-lamaran"
          className="mt-14 scroll-mt-28 rounded-[28px] border border-sky-200/80 bg-gradient-to-br from-[#f5faff] to-white p-6 shadow-[0_12px_34px_rgba(11,35,64,0.05)] sm:p-9"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <span className="inline-flex rounded-full bg-[#007cc3]/10 px-3.5 py-1 text-xs font-bold text-[#007cc3]">
                Lacak Mandiri Kandidat
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                Cek Status Lamaran Alumni
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Sudah mendaftar melalui BKK SMK Marhas? Masukkan{" "}
                <span className="font-semibold text-[#0b2340]">
                  Kode Lamaran
                </span>{" "}
                dan nomor WhatsApp yang didaftarkan untuk memantau tahapan
                seleksi dan catatan terbaru dari Tim BKK.
              </p>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleTrackSubmit}
                className="grid grid-cols-1 gap-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  required
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                  placeholder="Kode Lamaran (misal: MRH-BKK-270101)"
                  className="sm:col-span-5 rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-xs font-semibold text-[#0b2340] placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#007cc3] focus:outline-none sm:text-sm"
                />
                <input
                  type="tel"
                  required
                  value={trackWa}
                  onChange={(e) => setTrackWa(e.target.value)}
                  placeholder="Nomor WhatsApp Terdaftar"
                  className="sm:col-span-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="sm:col-span-3 cursor-pointer rounded-xl bg-[#007cc3] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#00649e] disabled:opacity-60 sm:text-sm"
                >
                  {trackLoading ? "Memeriksa..." : "Cek Status"}
                </button>
              </form>

              {trackError && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  {trackError}
                </div>
              )}

              {trackedResult && (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#007cc3]">
                        {trackedResult.trackingCode}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0b2340]">
                        {trackedResult.applicantName}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {trackedResult.job.title} -{" "}
                        <span className="font-semibold text-[#0b2340]">
                          {trackedResult.job.companyName}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {trackedResult.hasCv && (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                          CV PDF Terlampir
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          trackedResult.status === "ACCEPTED"
                            ? "bg-emerald-600 text-white"
                            : trackedResult.status === "REJECTED"
                              ? "bg-rose-600 text-white"
                              : trackedResult.status === "INTERVIEW"
                                ? "bg-amber-500 text-white"
                                : "bg-[#007cc3] text-white"
                        }`}
                      >
                        {trackedResult.status === "NEW"
                          ? "Lamaran Masuk"
                          : trackedResult.status === "REVIEWING"
                            ? "Verifikasi Berkas"
                            : trackedResult.status === "INTERVIEW"
                              ? "Tahap Wawancara / Tes"
                              : trackedResult.status === "ACCEPTED"
                                ? "Lolos Seleksi"
                                : "Belum Lolos"}
                      </span>
                    </div>
                  </div>

                  {/* 4-Stage Visual Stepper */}
                  {(() => {
                    const stepIndex =
                      trackedResult.status === "NEW"
                        ? 0
                        : trackedResult.status === "REVIEWING"
                          ? 1
                          : trackedResult.status === "INTERVIEW"
                            ? 2
                            : 3;
                    return (
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {STATUS_STEPS.map((st, idx) => {
                          const done = idx <= stepIndex;
                          const isRejectedFinal =
                            idx === 3 && trackedResult.status === "REJECTED";
                          return (
                            <div
                              key={st.key}
                              className={`rounded-xl border px-3 py-2.5 text-center text-[11px] font-semibold ${
                                isRejectedFinal
                                  ? "border-rose-200 bg-rose-50 text-rose-700"
                                  : done
                                    ? "border-sky-200 bg-sky-50 text-[#007cc3]"
                                    : "border-slate-100 bg-slate-50 text-slate-400"
                              }`}
                            >
                              <span className="block text-[10px] opacity-75">
                                Tahap {idx + 1}
                              </span>
                              <span>
                                {idx === 3 && trackedResult.status === "ACCEPTED"
                                  ? "Lolos Seleksi"
                                  : isRejectedFinal
                                    ? "Belum Lolos"
                                    : st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {trackedResult.adminNotes && (
                    <div className="mt-4 rounded-xl border border-sky-100 bg-[#f6faff] px-4 py-3 text-xs text-slate-700">
                      <span className="font-bold text-[#0b2340]">
                        Catatan Tim BKK:{" "}
                      </span>
                      {trackedResult.adminNotes}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Friendly Alur & Mitra Rekrutmen (Gambar 3 Chevron Infographic Guide) */}
        <section className="mt-16 border-t border-slate-200/80 pt-14">
          <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#007cc3] uppercase">
                Panduan Singkat BKK
              </p>
              <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#0b2340] sm:text-3xl">
                3 Langkah Mudah Menuju Dunia Kerja
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-500">
                Bingung mulai dari mana? Tim BKK SMK Marhas siap menemanimu dari
                persiapan berkas hingga lolos seleksi perusahaan.
              </p>
            </div>
            <Link
              href="/kontak"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#007cc3] shadow-sm ring-1 ring-slate-200 transition hover:bg-[#007cc3] hover:text-white sm:text-sm"
            >
              Tanya Tim BKK / Kerja Sama &rarr;
            </Link>
          </div>

          <BkkPanduanChevron
            steps={PLACEMENT_STEPS.map((item, idx) => ({
              step: item.step,
              title: item.title,
              desc: item.desc,
              actionLabel:
                idx === 0
                  ? "Pilih Lowongan"
                  : idx === 1
                    ? "Cek Status Lamaran"
                    : "Hubungi Tim BKK",
              actionHref:
                idx === 0
                  ? "#lowongan"
                  : idx === 1
                    ? "#cek-lamaran"
                    : "/kontak",
            }))}
          />

          {/* Partner Wall */}
          <div className="mt-10 border-t border-slate-200/70 pt-8">
            <p className="text-center text-xs font-semibold text-slate-500">
              Mitra Perusahaan &amp; Industri yang Aktif Merekrut Lulusan SMK
              Marhas
            </p>
            <div className="mt-5 grid grid-cols-2 items-center gap-3 sm:grid-cols-5 lg:grid-cols-10">
              {PARTNER_LOGOS.map((partner) => (
                <div
                  key={partner.name}
                  className="flex h-12 items-center justify-center rounded-2xl border border-slate-200/70 bg-white px-3 shadow-xs transition hover:border-sky-200 hover:shadow-sm"
                >
                  <img
                    src={partner.src}
                    alt={partner.name}
                    loading="lazy"
                    decoding="async"
                    className="h-5 w-auto max-w-full object-contain opacity-85 transition hover:opacity-100"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Reusable Embeds for Bursa Kerja & Kunjungan Industri */}
      <ReusableEmbedShowcase
        pageKey="bursa-kerja"
        eyebrow="Dokumentasi Industri & Karier"
        title="Cuplikan Kunjungan Industri & Kegiatan BKK"
        subtitle="Lihat langsung aktivitas kolaborasi industri siswa SMK Marhas Margahayu bersama mitra perusahaan."
      />

      {/* Poster Lightbox Modal */}
      {activePoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePoster.title}
          onClick={() => setActivePoster(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2340]/80 p-4 backdrop-blur-xs sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl bg-white shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setActivePoster(null)}
              aria-label="Tutup poster lowongan"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/85"
            >
              &#10005;
            </button>

            <div className="flex items-center justify-center bg-slate-950 p-3 md:col-span-7 md:p-5">
              <img
                src={activePoster.imageUrl}
                alt={activePoster.title}
                className="max-h-[76vh] w-full rounded-2xl object-contain"
              />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-5">
              <div>
                <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-[#007cc3] uppercase">
                  {POSTER_CATEGORY_LABEL[activePoster.category] || "Lowongan"}
                </span>
                <p className="mt-3 text-xs font-bold tracking-wide text-slate-500 uppercase">
                  {activePoster.companyName}
                </p>
                <h3 className="font-display mt-1 text-xl font-extrabold leading-snug text-[#0b2340]">
                  {activePoster.title}
                </h3>
                {activePoster.caption && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {activePoster.caption}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5">
                {activePoster.linkUrl && activePoster.linkUrl.startsWith("http") ? (
                  <a
                    href={activePoster.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#007cc3] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#00649e]"
                  >
                    Buka Tautan Pendaftaran &#8599;
                  </a>
                ) : (
                  <a
                    href="#lowongan"
                    onClick={() => setActivePoster(null)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b2340] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#13355c]"
                  >
                    Lamar Lewat Daftar Lowongan BKK &darr;
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActivePoster(null)}
                  className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job Detail & Quick Registration Modal */}
      {activeJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeJob.title}
          onClick={() => setActiveJob(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061528]/70 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveJob(null)}
              aria-label="Tutup detail lowongan"
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            <div className="flex flex-wrap items-center gap-3 pr-10">
              <div className="flex h-11 w-24 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 px-2.5">
                <img
                  src={activeJob.logo}
                  alt={activeJob.company}
                  className="h-6 w-auto max-w-full object-contain"
                />
              </div>
              <span className="rounded-full bg-[#0b2340] px-3 py-1 text-xs font-semibold text-white">
                {activeJob.major}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {activeJob.type}
              </span>
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold text-[#0b2340]">
              {activeJob.title}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#007cc3]">
              {activeJob.company}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-400">Lokasi Penempatan</p>
                <p className="mt-0.5 font-semibold text-[#0b2340]">
                  {activeJob.location}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Kompensasi</p>
                <p className="mt-0.5 font-semibold text-[#0b2340]">
                  {activeJob.salaryRange}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Batas Pendaftaran</p>
                <p className="mt-0.5 font-semibold text-[#0b2340]">
                  {activeJob.deadline} ({activeJob.quota})
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Kualifikasi Kandidat
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {activeJob.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Kelengkapan Berkas
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {activeJob.documents.map((doc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0b2340]" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0b2340]">
                  Daftar Seleksi via BKK SMK Marhas
                </h3>
                <Link
                  href={`/bursa-kerja/${activeJob.id}`}
                  className="text-xs font-bold text-[#007cc3] hover:underline"
                >
                  Buka Halaman Lowongan Penuh &#8599;
                </Link>
              </div>

              <BkkApplyForm
                key={activeJob.id}
                jobSlugOrId={activeJob.id}
                defaultMajor={activeJob.major}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
