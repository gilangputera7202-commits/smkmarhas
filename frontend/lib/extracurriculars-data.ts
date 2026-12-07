export interface ExtracurricularRecord {
  id?: string;
  slug: string;
  title: string;
  category: string;
  schedule: string;
  coachName?: string | null;
  achievementsNote?: string | null;
  description: string;
  imageUrl: string;
  objectives?: string[];
  activities?: string[];
  gallery_images?: string[];
}

export const EKSKUL_FALLBACK_RECORDS: ExtracurricularRecord[] = [
  {
    slug: "osis-smk-marhas",
    title: "OSIS SMK Marhas",
    category: "Organisasi & Kepemimpinan",
    schedule: "Setiap Rabu & Jumat · 15.00 - 17.00 WIB",
    coachName: "Wakil Kepala Sekolah Bidang Kesiswaan",
    achievementsNote:
      "Penyelenggara Utama PORAK, LDKS, MPLS, dan Hari Guru Nasional",
    description:
      "Organisasi Siswa Intra Sekolah yang melatih kepemimpinan, manajemen program kerja, komunikasi publik, serta menjadi motor penggerak seluruh agenda kesiswaan SMK Marhas Margahayu.",
    imageUrl: "/images/ekskul/osis.webp",
    objectives: [
      "Melatih jiwa kepemimpinan, musyawarah, dan tata kelola organisasi pelajar",
      "Menjembatani aspirasi siswa dengan manajemen sekolah secara konstruktif",
      "Mengelola agenda tahunan besar sekolah seperti MPLS, PORAK, dan peringatan hari besar",
    ],
    activities: [
      "Rapat koordinasi bidang, perencanaan anggaran kegiatan, dan evaluasi program",
      "Kepanitiaan PORAK, LASTRAMA, JUNISIMA, LDKS, serta upacara resmi sekolah",
      "Aksi bakti sosial, penggalangan solidaritas, dan kolaborasi antar ekstrakurikuler",
    ],
    gallery_images: [
      "/images/ekskul/osis.webp",
      "/images/samples/berita-porak-2025-p5.webp",
    ],
  },
  {
    slug: "pramuka",
    title: "Pramuka",
    category: "Kepanduan & Karakter",
    schedule: "Setiap Jumat · 14.30 - 17.00 WIB",
    coachName: "Pembina Pramuka Penegak SMK Marhas",
    achievementsNote:
      "Kontingen Aktif Kwarran Margahayu & Perkemahan Penegak Bantara",
    description:
      "Gerakan kepanduan Penegak yang membentuk kemandirian, kedisiplinan, kecakapan bertahan hidup di alam terbuka, pionering, dan jiwa sosial peserta didik.",
    imageUrl: "/images/ekskul/pramuka.webp",
    objectives: [
      "Menumbuhkan jiwa kepemimpinan, tanggung jawab, dan disiplin tinggi",
      "Melatih keterampilan kepramukaan, pertolongan pertama, dan navigasi alam",
      "Memperkuat solidaritas tim melalui perkemahan dan pelantikan Penegak Bantara",
    ],
    activities: [
      "Latihan rutin pionering, semaphore, sandi, dan keterampilan lapangan",
      "Perkemahan Pelantikan Penegak Bantara & Laksana tahunan",
      "Aksi bakti sosial, penghijauan, dan tim tanggap kegiatan sekolah",
    ],
    gallery_images: [
      "/images/ekskul/pramuka.webp",
      "/images/samples/galeri-hari-pramuka-65.webp",
    ],
  },
  {
    slug: "paskibra",
    title: "Paskibra",
    category: "Baris-Berbaris",
    schedule: "Setiap Senin & Kamis · 15.00 - 17.00 WIB",
    coachName: "Pembina Paskibra SMK Marhas",
    achievementsNote:
      "Pasukan Pengibar Bendera Resmi & Delegasi LKBB Bandung Raya",
    description:
      "Pembinaan baris-berbaris, variasi formasi upacara bendera, penguatan fisik dan mental disiplin, serta persiapan kompetisi LKBB antar pelajar.",
    imageUrl: "/images/ekskul/paskibra.webp",
    objectives: [
      "Membentuk postur disiplin, konsentrasi, dan kekompakan pasukan",
      "Menyiapkan petugas upacara resmi sekolah dan tingkat kecamatan/kabupaten",
      "Berprestasi dalam Lomba Ketangkasan Baris-Berbaris (LKBB)",
    ],
    activities: [
      "Latihan PBB dasar, variasi formasi, dan tata upacara bendera",
      "Pembinaan fisik terukur dan penguatan mental kepemimpinan",
      "Seleksi perwakilan Paskibraka tingkat Kabupaten Bandung",
    ],
    gallery_images: ["/images/ekskul/paskibra.webp"],
  },
  {
    slug: "english-club",
    title: "English Club",
    category: "Bahasa & Literasi",
    schedule: "Setiap Selasa · 15.00 - 17.00 WIB",
    coachName: "Tim Guru Bahasa Inggris SMK Marhas",
    achievementsNote:
      "Pembinaan Speaking, Debate, Speech & Persiapan Wawancara Kerja Global",
    description:
      "Komunitas praktik bahasa Inggris aktif melalui conversation club, speech, storytelling, debat pelajar, dan simulasi wawancara kerja berbahasa Inggris.",
    imageUrl: "/images/ekskul/english-club.webp",
    objectives: [
      "Meningkatkan kepercayaan diri berbicara bahasa Inggris di lingkungan sekolah",
      "Membiasakan kemampuan presentasi, debat, dan penulisan CV berbahasa Inggris",
      "Menyiapkan delegasi lomba speech, storytelling, dan debate tingkat kabupaten/provinsi",
    ],
    activities: [
      "Sesi conversation mingguan, vocabulary games, dan public speaking",
      "Latihan debat bahasa Inggris dan presentasi topik teknologi/industri",
      "Simulasi job interview berbahasa Inggris untuk siswa kelas XI dan XII",
    ],
    gallery_images: ["/images/ekskul/english-club.webp"],
  },
  {
    slug: "digital-community-marhas-dicomma",
    title: "Digital Community Marhas (DICOMMA)",
    category: "Teknologi & Media Digital",
    schedule: "Setiap Selasa & Kamis · 15.00 - 17.00 WIB",
    coachName: "Tim Pembina Kreatif & PPLG SMK Marhas",
    achievementsNote:
      "Tim Kreatif Dokumentasi, Desain, Fotografi, Videografi & Konten @marhasupdate",
    description:
      "Komunitas digital kreatif SMK Marhas yang mewadahi bakat fotografi, videografi, editing konten, desain grafis, penyiaran acara, dan eksplorasi media digital modern.",
    imageUrl: "/images/ekskul/dicomma.webp",
    objectives: [
      "Mengasah teknik fotografi, videografi, penyuntingan video, dan desain grafis",
      "Membangun portofolio media digital, penyiaran acara, dan konten kreatif sekolah",
      "Mendokumentasikan seluruh kegiatan, lomba, dan prestasi SMK Marhas secara profesional",
    ],
    activities: [
      "Workshop komposisi kamera, lighting, color grading, dan desain visual",
      "Peliputan langsung PORAK, Hari Guru, LKS, dan kegiatan sekolah lainnya",
      "Produksi konten visual kreatif dan pengelolaan publikasi digital sekolah",
    ],
    gallery_images: [
      "/images/ekskul/dicomma.webp",
      "/images/samples/berita-porak-esport-2025.webp",
    ],
  },
  {
    slug: "basket",
    title: "Basket",
    category: "Olahraga",
    schedule: "Setiap Senin & Rabu · 15.30 - 17.30 WIB",
    coachName: "Pelatih Basket SMK Marhas",
    achievementsNote:
      "Juara 3 Dynamix Basketball Invitational Vol. 3 Tingkat Kabupaten Bandung",
    description:
      "Pembinaan teknik fundamental bola basket, pola serangan dan pertahanan tim, penguatan stamina, serta kompetisi kejuaraan pelajar tingkat Kabupaten Bandung hingga Jawa Barat.",
    imageUrl: "/images/ekskul/basket.webp",
    objectives: [
      "Menguasai fundamental dribbling, passing, shooting, dan pertahanan man-to-man",
      "Membangun kekompakan tim, stamina prima, dan mental tanding yang sportif",
      "Meraih podium pada kejuaraan bola basket pelajar tingkat Kabupaten Bandung dan Jawa Barat",
    ],
    activities: [
      "Latihan fundamental rutin, fisik, dan pola set-play serangan/pertahanan",
      "Latih tanding (sparring) bersama sekolah se-Bandung Raya",
      "Partisipasi turnamen resmi seperti Dynamix Basketball Invitational",
    ],
    gallery_images: [
      "/images/ekskul/basket.webp",
      "/images/samples/prestasi-basket-dynamix-vol3.webp",
      "/images/samples/berita-basket-dynamix-team.webp",
    ],
  },
  {
    slug: "futsal",
    title: "Futsal",
    category: "Olahraga",
    schedule: "Setiap Selasa & Sabtu · 15.30 - 17.30 WIB",
    coachName: "Pelatih Futsal SMK Marhas",
    achievementsNote:
      "Skuad Aktif Turnamen Futsal Pelajar Putra & Putri Bandung Raya",
    description:
      "Latihan fisik terukur, penguasaan bola cepat, rotasi strategi permainan tim, serta uji tanding rutin antar sekolah untuk melahirkan atlet futsal pelajar yang sportif.",
    imageUrl: "/images/ekskul/futsal.webp",
    objectives: [
      "Meningkatkan stamina, kelincahan, dan penguasaan teknik dasar futsal",
      "Menanamkan nilai sportivitas dan komunikasi efektif di lapangan",
      "Mewakili SMK Marhas pada turnamen futsal pelajar putra dan putri Bandung Raya",
    ],
    activities: [
      "Latihan fisik, passing drill, set-piece, dan strategi rotasi",
      "Pertandingan uji coba rutin (sparring) antar sekolah Bandung Raya",
      "Kompetisi resmi antar pelajar serta dukungan penuh pada PORAK tahunan",
    ],
    gallery_images: [
      "/images/ekskul/futsal.webp",
      "/images/samples/berita-porak-2025-p5.webp",
    ],
  },
  {
    slug: "bola-voli",
    title: "Bola Voli",
    category: "Olahraga",
    schedule: "Setiap Rabu & Jumat · 15.30 - 17.30 WIB",
    coachName: "Pembina Olahraga Bola Voli",
    achievementsNote: "Tim Bola Voli Putra & Putri SMK Marhas Margahayu",
    description:
      "Wadah latihan passing, smash, blocking, kekompakan komunikasi lapangan, serta pembinaan fisik bagi siswa dan siswi penggemar olahraga bola voli.",
    imageUrl: "/images/ekskul/voli.webp",
    objectives: [
      "Melatih ketepatan passing bawah, passing atas, servis, blocking, dan smash",
      "Membangun koordinasi tim serta daya tahan fisik di lapangan",
      "Menyiapkan regu putra dan putri untuk turnamen pelajar Kabupaten Bandung",
    ],
    activities: [
      "Latihan teknik dasar dan koordinasi posisi setter, spiker, dan libero",
      "Internal game mingguan dan uji tanding antar sekolah sekitar Margahayu",
      "Keikutsertaan kejuaraan voli antar SMK dan kompetisi PORAK sekolah",
    ],
    gallery_images: ["/images/ekskul/voli.webp"],
  },
  {
    slug: "badminton",
    title: "Badminton",
    category: "Olahraga",
    schedule: "Setiap Kamis · 15.30 - 17.30 WIB",
    coachName: "Pembina Olahraga Bulu Tangkis",
    achievementsNote:
      "Pembinaan Tunggal & Ganda Pelajar Kecamatan Margahayu & Kab. Bandung",
    description:
      "Latihan footwork, kelincahan refleks, akurasi servis dan smash, serta tanding sparing rutin untuk mengasah prestasi siswa di cabang bulu tangkis.",
    imageUrl: "/images/ekskul/badminton.webp",
    objectives: [
      "Melatih kelincahan langkah kaki (footwork), kontrol pukulan, dan daya tahan",
      "Mengasah strategi permainan kategori tunggal maupun ganda",
      "Mewakili sekolah dalam kejuaraan bulu tangkis pelajar tingkat daerah",
    ],
    activities: [
      "Drilling pukulan lob, dropshot, netting, dan smash terarah",
      "Latih tanding internal berjenjang dan sparing antar komunitas pelajar",
      "Persiapan kontingen bulu tangkis untuk kejuaraan O2SN dan turnamen daerah",
    ],
    gallery_images: ["/images/ekskul/badminton.webp"],
  },
  {
    slug: "pencak-silat",
    title: "Pencak Silat",
    category: "Bela Diri",
    schedule: "Setiap Selasa & Jumat · 15.30 - 17.30 WIB",
    coachName: "Pelatih Pencak Silat SMK Marhas",
    achievementsNote:
      "Borong 7 Medali (2 Emas, 3 Perak, 2 Perunggu) YoSilat National Championship 2026",
    description:
      "Pelestarian seni bela diri tradisional Indonesia sekaligus pembinaan atlet prestasi kategori tanding dan seni tunggal-ganda-regu hingga kejuaraan tingkat nasional.",
    imageUrl: "/images/ekskul/silat.webp",
    objectives: [
      "Membentuk ketahanan fisik, keberanian, sportivitas, dan pengendalian diri",
      "Menguasai jurus baku seni pencak silat serta teknik kategori tanding",
      "Mencetak pesilat berprestasi pada kejuaraan provinsi dan nasional",
    ],
    activities: [
      "Latihan kuda-kuda, tendangan, bantingan aman, dan rangkaian jurus seni",
      "Pemusatan latihan fisik dan simulasi tanding bersama pelatih bersertifikat",
      "Keikutsertaan kejuaraan resmi termasuk YoSilat National Championship",
    ],
    gallery_images: [
      "/images/ekskul/silat.webp",
      "/images/samples/prestasi-yosilat-7-medali-2026.webp",
    ],
  },
];

export const FALLBACK_IMAGE_BY_SLUG: Record<string, string> = Object.fromEntries(
  EKSKUL_FALLBACK_RECORDS.map((item) => [item.slug, item.imageUrl]),
);

export function resolveEkskulImage(
  slug?: string | null,
  imageUrl?: string | null,
): string {
  const fallbackImg = slug ? FALLBACK_IMAGE_BY_SLUG[slug] : undefined;
  const isGeneric =
    !imageUrl ||
    imageUrl.includes("fasilitas-kampus") ||
    imageUrl.includes("hero-marhas-bg");
  if (isGeneric && fallbackImg) {
    return fallbackImg;
  }
  return imageUrl || fallbackImg || "/images/fasilitas-kampus.webp";
}

export function slugifyEkskul(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
