export type DocTabId = "guide" | "api" | "tech";

export interface DocCalloutBlock {
  tone: "info" | "tip";
  text: string;
}

export interface DocTableBlock {
  headers: string[];
  rows: string[][];
}

export interface DocParamField {
  name: string;
  in: "path" | "query" | "header" | "cookie";
  type: string;
  required?: boolean;
  description: string;
}

export interface DocSchemaField {
  name: string;
  type: string;
  required?: boolean;
  constraints?: string;
  description: string;
}

export interface DocEndpointSchema {
  contentType?: string;
  requestSchemaName?: string;
  parameters?: DocParamField[];
  requestFields?: DocSchemaField[];
  responseStatus?: number;
  responseSchemaName?: string;
  responseFields?: DocSchemaField[];
}

export interface DocEndpointRow {
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  auth: string;
  description: string;
  schema?: DocEndpointSchema;
}

export interface DocCodeBlock {
  label: string;
  language: string;
  code: string;
}

export interface DocSection {
  id: string;
  title: string;
  paragraphs?: string[];
  table?: DocTableBlock;
  endpoints?: DocEndpointRow[];
  callouts?: DocCalloutBlock[];
  codeBlocks?: DocCodeBlock[];
  steps?: string[];
}

export interface DocPageItem {
  id: string;
  tab: DocTabId;
  group: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  iconName:
    | "compass"
    | "shield"
    | "newspaper"
    | "megaphone"
    | "users"
    | "harddrive"
    | "briefcase"
    | "settings"
    | "code"
    | "lock"
    | "globe"
    | "server"
    | "database"
    | "wrench";
  intro: string;
  sections: DocSection[];
  isUploadedDoc?: boolean;
  uploadedMeta?: {
    dbId: string;
    originalName: string;
    sizeBytes: number;
    fileUrl?: string | null;
    updatedAt: string;
    uploadedByName?: string;
    rawMarkdown: string;
    openapiSpec?: Record<string, unknown> | null;
  };
}

export const DOC_TABS: Array<{ id: DocTabId; label: string }> = [
  { id: "guide", label: "Panduan Portal" },
  { id: "api", label: "API Reference" },
  { id: "tech", label: "Developer & Coding" },
];

export const DOC_PAGES: DocPageItem[] = [
  // =========================================================================
  // TAB 1: PANDUAN PORTAL (HUMAS, BKK, SPMB, SUPER ADMIN)
  // =========================================================================
  {
    id: "quickstart-portal",
    tab: "guide",
    group: "Memulai",
    eyebrow: "Memulai",
    title: "Ringkasan & Hak Akses Role",
    subtitle:
      "Pembagian akses ruang kerja untuk Humas, BKK, Panitia SPMB, dan Super Admin SMK Marhas Margahayu.",
    iconName: "compass",
    intro:
      "Ruang kerja Admin (/admin) memisahkan wewenang setiap unit sekolah menggunakan 4 role RBAC. Setiap perubahan konten secara otomatis menghapus cache publik (60 detik) dan tercatat di Audit Log.",
    sections: [
      {
        id: "matriks-role-rbac",
        title: "Matriks 4 Role Pengguna",
        paragraphs: [
          "Backend (RolesGuard) memvalidasi role pada setiap request API. Akun SUPER_ADMIN memiliki akses penuh ke seluruh modul dan pengaturan operator.",
        ],
        table: {
          headers: ["Role", "Unit Kerja", "Cakupan Menu & Izin Utama"],
          rows: [
            [
              "SUPER_ADMIN",
              "IT & Pimpinan",
              "Seluruh 12 menu admin, kelola Akun Operator, Sesi Perangkat, Audit Log, dan hapus permanen.",
            ],
            [
              "HUMAS_EDITOR",
              "Humas & Redaksi",
              "Ringkasan, Pengumuman, Prestasi, Berita, Jurusan & Karya, Profil & Sarana, Pustaka Media (termasuk hapus berkas), Testimoni & FAQ.",
            ],
            [
              "BKK_OFFICER",
              "Koordinator BKK",
              "Ringkasan, Pengumuman, Bursa Kerja BKK (Lowongan, Pipeline Pelamar, Export CSV), Mitra Industri, dan Pustaka Media.",
            ],
            [
              "SPMB_PANITIA",
              "Panitia SPMB",
              "Ringkasan, Pengumuman SPMB, Pustaka Media (brosur PDF), FAQ, Kotak Masuk, dan Pengaturan spmb_config.",
            ],
          ],
        },
        callouts: [
          {
            tone: "info",
            text: "Akun bawaan hasil seed: admin@smkmarhas.sch.id (SUPER_ADMIN), humas@smkmarhas.sch.id (HUMAS_EDITOR), bkk@smkmarhas.sch.id (BKK_OFFICER), dan spmb@smkmarhas.sch.id (SPMB_PANITIA). Segera perbarui sandi sebelum produksi.",
          },
        ],
      },
      {
        id: "pintasan-navigasi",
        title: "Pintasan Keyboard & Unggah .md",
        table: {
          headers: ["Pintasan / Fitur", "Konteks", "Fungsi"],
          rows: [
            ["Ctrl + K / Cmd + K", "Seluruh halaman /admin", "Membuka Command Palette perpindahan modul cepat."],
            ["/", "Halaman Panduan & API", "Memfokuskan kolom pencarian dokumentasi secara instan."],
            ["Tombol + Unggah .md", "Header Panduan & API", "Mengunggah file dokumentasi .md atau skema .json langsung ke server & database."],
            ["Esc", "Modal & Konfirmasi", "Menutup jendela dialog atau membatalkan konfirmasi dengan aman."],
          ],
        },
      },
    ],
  },
  {
    id: "panduan-dashboard",
    tab: "guide",
    group: "Memulai",
    eyebrow: "Memulai",
    title: "Dashboard & Grafik Kesiapan",
    subtitle:
      "Cara kerja metrik real-time dan perhitungan persentase Kesiapan Modul Sekolah.",
    iconName: "settings",
    intro:
      "Halaman /admin mengambil agregasi langsung dari MySQL melalui endpoint GET /api/v1/admin/dashboard/stats tanpa data statis.",
    sections: [
      {
        id: "segmen-grafik-kesiapan",
        title: "Segmen Grafik Kesiapan Modul (c-chart-21)",
        table: {
          headers: ["Segmen", "Sumber Data MySQL", "Makna Operasional"],
          rows: [
            [
              "perhatian",
              "unreadInquiries + newApplications + draftOrPausedCount",
              "Pesan masuk belum dibaca, pelamar BKK berstatus NEW, dan draf yang belum tayang.",
            ],
            [
              "publikasi",
              "announcementsCount + achievementsCount + newsCount",
              "Jumlah pengumuman, prestasi, dan berita berstatus PUBLISHED.",
            ],
            [
              "karier",
              "openJobsCount + partnersCount + projectsCount",
              "Lowongan kerja OPEN, mitra industri aktif, dan karya siswa.",
            ],
            [
              "profil",
              "programs + teachers + facilities + extracurriculars + galleries + testimonials + faqs",
              "Total entitas profil dan akademik sekolah yang aktif.",
            ],
          ],
        },
        callouts: [
          {
            tone: "tip",
            text: "Persentase kesiapan meningkat mendekati 100% ketika tim menindaklanjuti kotak masuk UNREAD, memproses pelamar NEW, dan memublikasikan konten DRAFT.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-humas-publikasi",
    tab: "guide",
    group: "Divisi Humas",
    eyebrow: "Divisi Humas",
    title: "Berita, Pengumuman & Prestasi",
    subtitle:
      "Alur penerbitan artikel berita, pengumuman berlampiran poster/PDF, dan piagam kejuaraan siswa.",
    iconName: "newspaper",
    intro:
      "Setiap konten berstatus PUBLISHED langsung tampil di halaman utama dan memiliki URL ramah SEO yang dibuat otomatis dari judul.",
    sections: [
      {
        id: "publikasi-berita-pengumuman",
        title: "Langkah Penerbitan Standar",
        steps: [
          "Berita (/admin/berita): Pilih kategori resmi, unggah gambar sampul 16:9 atau pilih dari Pustaka Media, tulis isi di RichContentEditor, lalu simpan sebagai PUBLISHED.",
          "Pengumuman (/admin/pengumuman): Isi poster gambar (imageUrl) bila ada, lampirkan PDF surat edaran melalui DocumentUploadField, atur prioritas (NORMAL, IMPORTANT, URGENT), dan isi expiresAt bila pengumuman berbatas waktu.",
          "Prestasi (/admin/prestasi): Pilih tingkat kejuaraan (KABUPATEN s.d. INTERNASIONAL), hubungkan ke jurusan (PPLG / Teknik Mesin), tulis cerita prestasi di RichContentEditor, dan lampirkan sertifikat/SK resmi.",
        ],
      },
      {
        id: "tutorial-sisipkan-foto-inline",
        title: "Tutorial: Menambahkan Banyak Foto & Caption di Tengah Artikel",
        paragraphs: [
          "Selain Foto Sampul di bagian atas, admin dapat menyisipkan beberapa foto dokumentasi tambahan lengkap dengan keterangan (caption) tepat di antara paragraf artikel Berita, Pengumuman, maupun Prestasi.",
        ],
        steps: [
          "Tulis paragraf pembuka di kotak RichContentEditor, lalu letakkan kursor di baris kosong tempat foto ingin ditampilkan.",
          "Klik tombol biru 'Sisipkan Foto' di ujung kanan bilah alat editor.",
          "Pilih '1. Upload Foto Baru' untuk mengunggah foto langsung dari komputer/HP (otomatis terkompresi WebP), atau klik 'Pilih dari Pustaka Media' untuk memakai ulang foto yang sudah pernah diunggah.",
          "Isi kolom '2. Keterangan Foto / Caption (Opsional)' agar di bawah foto muncul teks penjelasan yang rapi, lalu klik '3. Masukkan Foto ke Artikel'.",
          "Ulangi langkah 1-4 bila ingin menyisipkan lebih dari satu foto di paragraf berbeda, lalu klik tab 'Pratinjau' di pojok kanan atas editor untuk memeriksa hasil akhir sebelum klik Simpan.",
        ],
        callouts: [
          {
            tone: "tip",
            text: "RichContentEditor mendukung tombol bilah alat (Subjudul, Tebal, Miring, Daftar, Kutipan, Tautan, Sisipkan Foto) sekaligus format Markdown sederhana seperti ## Subjudul dan **teks tebal**.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-humas-profil",
    tab: "guide",
    group: "Divisi Humas",
    eyebrow: "Divisi Humas",
    title: "Guru, Bagan Struktur & Sarana",
    subtitle:
      "Mengatur pohon organisasi pimpinan sekolah, jurusan, fasilitas Kampus 1/2, ekskul, dan galeri.",
    iconName: "users",
    intro:
      "Menu Profil & Sarana (/admin/profil-sekolah) dan Jurusan & Karya (/admin/jurusan) mengendalikan seluruh data struktural institusi.",
    sections: [
      {
        id: "hierarki-bagan-guru",
        title: "Pengaturan Bagan Organisasi (/guru-staf)",
        table: {
          headers: ["Kolom", "Aturan Nilai", "Efek pada Halaman Publik"],
          rows: [
            ["isLeadership", "true / false", "Menampilkan staf pada struktur bagan kepemimpinan utama."],
            ["orgTier", "1 sampai 4", "1 = Kepala Sekolah, 2 = Wakasek/Ka.TU, 3-4 = Kaprog & Koordinator."],
            ["reportsToId", "ID Guru Atasan", "Menggambar garis relasi vertikal ke atasan langsung di ManagementOrgTree."],
          ],
        },
      },
      {
        id: "sarana-dan-galeri",
        title: "Kampus 1/2, Ekskul & Galeri",
        steps: [
          "Sarana: Kelompokkan ruang praktik ke KAMPUS_1 atau KAMPUS_2 agar tab filter halaman /fasilitas akurat.",
          "Galeri: Gunakan tipe PHOTO untuk foto kegiatan (otomatis WebP) atau VIDEO untuk tautan dokumentasi video.",
          "Jurusan & Karya: Perbarui daftar kompetensi, prospek karier, teknologi, dan portofolio proyek siswa.",
        ],
      },
    ],
  },
  {
    id: "panduan-pustaka",
    tab: "guide",
    group: "Manajemen Aset",
    eyebrow: "Manajemen Aset",
    title: "Pustaka Media (Drive Sekolah)",
    subtitle:
      "Penyimpanan terpusat untuk memanggil ulang foto WebP dan dokumen PDF tanpa unggah berulang.",
    iconName: "harddrive",
    intro:
      "Halaman /admin/pustaka bekerja layaknya Google Drive internal sekolah dan terhubung langsung ke tombol Pilih dari Pustaka Media di seluruh form editor.",
    sections: [
      {
        id: "cara-pakai-pustaka",
        title: "Alur Kerja Pustaka Media",
        steps: [
          "Unggah berkas JPG/PNG/WebP (maks 5 MB) atau dokumen PDF (maks 10 MB) ke folder kategori (news, announcements, bkk, profiles, general).",
          "Server memverifikasi magic bytes biner asli dan mengonversi foto secara otomatis ke format WebP (lebar maks 1920px, kualitas 84).",
          "Gunakan pencarian nama berkas, filter tipe (Gambar / PDF), klik kartu untuk pratinjau penuh atau menyalin URL, dan pakai ulang di banyak halaman sekaligus.",
        ],
        callouts: [
          {
            tone: "info",
            text: "Penghapusan berkas di Pustaka dibatasi untuk SUPER_ADMIN dan HUMAS_EDITOR serta dilindungi dialog konfirmasi permanen.",
          },
        ],
      },
    ],
  },
  {
    id: "panduan-bkk-spmb",
    tab: "guide",
    group: "BKK, SPMB & Sistem",
    eyebrow: "BKK, SPMB & Sistem",
    title: "BKK, SPMB, Pengaturan & Sesi",
    subtitle:
      "Seleksi pelamar kerja BKK, pembaruan gelombang SPMB, manajemen operator, dan pencabutan sesi perangkat.",
    iconName: "briefcase",
    intro:
      "Setiap perubahan status sensitif pada portal dilindungi dropdown Portal AdminSelect dan modal konfirmasi global untuk mencegah kesalahan klik.",
    sections: [
      {
        id: "alur-seleksi-bkk",
        title: "Pipeline Pelamar BKK (/admin/bkk)",
        table: {
          headers: ["Status", "Konfirmasi Wajib?", "Keterangan"],
          rows: [
            ["NEW -> REVIEWING -> INTERVIEW", "Tidak", "Tahap peninjauan berkas CV dan penjadwalan wawancara."],
            ["ACCEPTED", "Ya (Modal Konfirmasi)", "Pelamar dinyatakan diterima bekerja atau magang industri."],
            ["REJECTED", "Ya (Modal Konfirmasi)", "Pelamar dinyatakan belum lolos seleksi lowongan."],
          ],
        },
      },
      {
        id: "pengaturan-spmb-dan-keamanan",
        title: "SPMB, Operator & Keamanan Sesi (/admin/pengaturan)",
        steps: [
          "Tab Pengaturan: Ubah spmb_config (tahun ajaran, label gelombang, link pendaftaran, status buka/tutup), general_info, dan contact_info.",
          "Tab Keamanan & Sesi: Ubah kata sandi akun aktif dan cabut sesi perangkat asing dari daftar AdminSession.",
          "Tab Akun Operator (khusus SUPER_ADMIN): Tambah operator baru, ubah role, atau nonaktifkan akun staf yang sudah tidak bertugas.",
        ],
      },
    ],
  },

  // =========================================================================
  // TAB 2: API REFERENCE (DENGAN OPENAPI / SWAGGER SCHEMA INSPECTOR LENGKAP)
  // =========================================================================
  {
    id: "api-openapi-overview",
    tab: "api",
    group: "OpenAPI 3.1 & Auth",
    eyebrow: "OpenAPI 3.1 Specification",
    title: "OpenAPI 3.1, Auth & Sessions",
    subtitle:
      "Spesifikasi mesin OpenAPI 3.1.0 (/api/v1/docs/openapi.json), skema autentikasi JWT Bearer, dan cookie marhas_rt.",
    iconName: "lock",
    intro:
      "Setiap fitur dan endpoint memiliki skema tervalidasi (DTO + Prisma). Klik tombol 'Skema' pada baris endpoint mana pun di bawah untuk membuka rincian parameter, tipe data request body, batas validasi, dan skema respons ala Swagger.",
    sections: [
      {
        id: "spec-and-health-endpoints",
        title: "OpenAPI Spec & Healthcheck",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/docs",
            auth: "Public · Swagger UI",
            description:
              "Antarmuka interaktif Swagger UI OpenAPI 3.1 (tujuan redirect otomatis dari root URL backend /).",
            schema: {
              responseStatus: 200,
              responseSchemaName: "Swagger UI HTML (OpenAPI 3.1.0)",
              responseFields: [
                {
                  name: "html",
                  type: "text/html",
                  description:
                    "Halaman interaktif Swagger UI 5 yang otomatis memuat /api/v1/docs/openapi.json.",
                },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/docs/openapi.json",
            auth: "Public · OpenAPI 3.1.0",
            description: "Dokumen JSON OpenAPI 3.1.0 murni untuk diimpor ke Swagger UI, Postman, Insomnia, atau Bruno.",
            schema: {
              responseStatus: 200,
              responseSchemaName: "OpenAPIObject (3.1.0)",
              responseFields: [
                { name: "openapi", type: "string", description: "Versi spesifikasi ('3.1.0')." },
                { name: "info", type: "object", description: "Metadata judul, versi, dan kontak API." },
                { name: "components.schemas", type: "Record<string, Schema>", description: "Seluruh skema DTO, envelope error, dan model entitas." },
                { name: "paths", type: "Record<string, PathItem>", description: "Definisi lengkap seluruh endpoint publik dan admin." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/health",
            auth: "Public",
            description: "Mengecek koneksi MySQL (SELECT 1) dan mengembalikan uptime server.",
            schema: {
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<HealthStatus>",
              responseFields: [
                { name: "data.status", type: "'healthy'", description: "Indikator kesehatan aplikasi." },
                { name: "data.database", type: "'mysql-connected'", description: "Status kueri SELECT 1 ke MySQL 8.0." },
                { name: "data.uptimeSeconds", type: "integer", description: "Durasi aktif proses Node.js dalam detik." },
                { name: "data.service", type: "'smk-marhas-api'", description: "Identitas layanan API." },
              ],
            },
          },
        ],
      },
      {
        id: "auth-endpoints-schemas",
        title: "Authentication & Device Session Schemas",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/auth/login",
            auth: "Public · 8 req/m",
            description: "Autentikasi email & password Argon2id; mengembalikan accessToken (20m) dan Set-Cookie marhas_rt (7d).",
            schema: {
              contentType: "application/json",
              requestSchemaName: "LoginDto",
              requestFields: [
                { name: "email", type: "string (email)", required: true, constraints: "maxLength: 191", description: "Alamat email operator terdaftar." },
                { name: "password", type: "string", required: true, constraints: "minLength: 6, maxLength: 128", description: "Kata sandi akun (kunci otomatis 15m jika gagal 5x)." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<LoginResponse>",
              responseFields: [
                { name: "data.accessToken", type: "string (JWT)", description: "Bearer token berumur 20 menit." },
                { name: "data.user", type: "AdminUser", description: "{ id, email, fullName, role: AdminRole, avatarUrl }." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/auth/refresh",
            auth: "Cookie marhas_rt · 20 req/m",
            description: "Memutar sesi refresh token menjadi pasangan token baru.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "RefreshTokenDto",
              parameters: [
                { name: "marhas_rt", in: "cookie", type: "string (HttpOnly)", required: false, description: "Cookie sesi refresh otomatis." },
              ],
              requestFields: [
                { name: "refreshToken", type: "string", required: false, description: "Fallback opsional jika klien non-browser." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<LoginResponse>",
              responseFields: [
                { name: "data.accessToken", type: "string (JWT)", description: "Access token baru." },
                { name: "data.user", type: "AdminUser", description: "Profil operator terautentikasi." },
              ],
            },
          },
          {
            method: "PATCH",
            path: "/api/v1/auth/password",
            auth: "Bearer JWT",
            description: "Mengganti kata sandi akun yang sedang aktif.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "ChangePasswordDto",
              requestFields: [
                { name: "currentPassword", type: "string", required: true, constraints: "6..128 chars", description: "Kata sandi saat ini." },
                { name: "newPassword", type: "string", required: true, constraints: "8..128 chars", description: "Kata sandi baru yang akan di-hash Argon2id." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<{ updated: boolean }>",
              responseFields: [
                { name: "data.updated", type: "boolean", description: "Bernilai true setelah kata sandi tersimpan." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/auth/sessions",
            auth: "Bearer JWT",
            description: "Daftar sesi perangkat aktif pada akun saat ini (DELETE tersedia di /auth/sessions/:id).",
            schema: {
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<ActiveSession[]>",
              responseFields: [
                { name: "id", type: "string", description: "ID sesi perangkat." },
                { name: "ipAddress", type: "string | null", description: "Alamat IP login." },
                { name: "userAgent", type: "string | null", description: "Identitas browser/OS perangkat." },
                { name: "isCurrent", type: "boolean", description: "Menandai perangkat yang sedang dipakai saat ini." },
              ],
            },
          },
        ],
        codeBlocks: [
          {
            label: "cURL",
            language: "bash",
            code: `curl -i -X POST http://localhost:4000/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"admin@smkmarhas.sch.id","password":"MarhasUnggul#2027!"}'`,
          },
          {
            label: "200 JSON",
            language: "json",
            code: `{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "cm4...",
      "email": "admin@smkmarhas.sch.id",
      "fullName": "Super Admin SMK Marhas",
      "role": "SUPER_ADMIN",
      "avatarUrl": "/images/logo-marhas.webp"
    }
  },
  "timestamp": "2026-12-06T10:15:58.000Z"
}`,
          },
        ],
      },
    ],
  },
  {
    id: "api-error-format",
    tab: "api",
    group: "OpenAPI 3.1 & Auth",
    eyebrow: "Error Schema",
    title: "Error Envelope & Status Codes",
    subtitle:
      "Skema ApiErrorEnvelope (AllExceptionsFilter) untuk pesan ramah pengguna dan pelacakan teknis ERR-XXXX.",
    iconName: "shield",
    intro:
      "Semua kegagalan HTTP maupun constraint database dinormalisasi ke dalam satu skema JSON yang konsisten.",
    sections: [
      {
        id: "error-schema-table",
        title: "Properti Skema ApiErrorEnvelope",
        table: {
          headers: ["Field", "Tipe", "Deskripsi"],
          rows: [
            ["success", "boolean (false)", "Penanda kegagalan operasi."],
            ["statusCode", "integer", "Kode HTTP standar (400, 401, 403, 404, 409, 413, 429, 500)."],
            ["errorCode", "enum string", "VALIDATION_ERROR | UNIQUE_CONSTRAINT | FOREIGN_KEY_CONSTRAINT | RECORD_NOT_FOUND | VALUE_TOO_LONG | PAYLOAD_TOO_LARGE | RATE_LIMIT_EXCEEDED | AUTH_UNAUTHORIZED | AUTH_FORBIDDEN | INTERNAL_SERVER_ERROR."],
            ["requestId", "string", "ID unik pelacakan log server berformat ERR-XXXXXXXX."],
            ["userMessage", "string", "Kalimat Bahasa Indonesia jelas untuk pengguna depan."],
            ["technicalMessage", "string", "Keterangan teknis bagi admin/developer backend."],
            ["errors", "string[]?", "Daftar pesan validasi per kolom jika statusCode 400."],
            ["details", "object?", "Metadata target constraint atau raw validation array."],
          ],
        },
        codeBlocks: [
          {
            label: "ApiErrorEnvelope Example",
            language: "json",
            code: `{
  "success": false,
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "requestId": "ERR-8A2F19C0",
  "message": "Judul minimal terdiri dari 3 karakter.",
  "userMessage": "Judul minimal terdiri dari 3 karakter.",
  "technicalMessage": "Validation failed (1 field error)",
  "errors": ["Judul minimal terdiri dari 3 karakter."],
  "path": "/api/v1/admin/announcements",
  "timestamp": "2026-12-06T10:20:00.000Z"
}`,
          },
        ],
      },
    ],
  },
  {
    id: "api-public-endpoints",
    tab: "api",
    group: "Domain Endpoints",
    eyebrow: "Public Portal Schemas",
    title: "Public Portal, BKK Apply & Contact",
    subtitle:
      "Skema parameter query, request body, dan respons untuk seluruh fitur publik website sekolah.",
    iconName: "globe",
    intro:
      "Endpoint publik berjalan tanpa JWT dan menggunakan ValidationPipe ketat serta proteksi honeypot `website` pada form pengiriman data.",
    sections: [
      {
        id: "public-home-search-analytics",
        title: "Home, Search & Analytics Schemas",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/public/home",
            auth: "Public · Cache 60s",
            description: "Agregat lengkap halaman utama sekolah (di-cache 60 detik di memori).",
            schema: {
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<PublicHomePayload>",
              responseFields: [
                { name: "settings", type: "Record<string, object>", description: "general_info, contact_info, spmb_config, hero_stats." },
                { name: "programs", type: "Program[]", description: "Daftar jurusan aktif (PPLG & Teknik Mesin)." },
                { name: "announcements", type: "Announcement[]", description: "Pengumuman terbaru yang belum kedaluwarsa." },
                { name: "achievements", type: "Achievement[]", description: "Prestasi unggulan siswa." },
                { name: "news", type: "NewsArticle[]", description: "Artikel berita terbaru." },
                { name: "facilities / partners / testimonials / faqs", type: "Array", description: "Koleksi komponen beranda." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/public/search",
            auth: "Public · 30 req/m",
            description: "Pencarian global lintas berita, pengumuman, prestasi, program, lowongan BKK, dan guru.",
            schema: {
              parameters: [
                { name: "q", in: "query", type: "string", required: true, description: "Kata kunci pencarian." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<GlobalSearchResult>",
              responseFields: [
                { name: "news / announcements / achievements / jobs / teachers", type: "Array", description: "Hasil kecocokan per kategori modul." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/public/analytics/hit",
            auth: "Public · 45 req/m",
            description: "Menambah counter metrik harian di tabel analytics_events_daily.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "RecordAnalyticsHitDto",
              requestFields: [
                { name: "metricKey", type: "'page_views' | 'news_reads' | 'bkk_views' | 'spmb_clicks'", required: true, description: "Jenis metrik kunjungan yang dicatat." },
              ],
              responseStatus: 201,
              responseSchemaName: "ApiEnvelope<{ recorded: boolean }>",
              responseFields: [
                { name: "recorded", type: "boolean", description: "Status pencatatan metrik." },
              ],
            },
          },
        ],
      },
      {
        id: "public-bkk-and-inquiries",
        title: "BKK Application, Tracking & Contact Schemas",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/public/bkk-jobs/:slugOrId/apply",
            auth: "Public · 6 req/m",
            description: "Mengirim lamaran kerja BKK beserta unggahan CV PDF (maks 3 MB).",
            schema: {
              contentType: "multipart/form-data",
              requestSchemaName: "CreateBkkApplicationDto",
              parameters: [
                { name: "slugOrId", in: "path", type: "string", required: true, description: "Slug atau ID lowongan BKK yang dilamar." },
              ],
              requestFields: [
                { name: "applicantName", type: "string", required: true, constraints: "2..160 chars", description: "Nama lengkap pelamar." },
                { name: "whatsapp", type: "string", required: true, constraints: "8..40 chars", description: "Nomor WhatsApp aktif kandidat." },
                { name: "major", type: "string", required: true, constraints: "2..80 chars", description: "Asal jurusan / keahlian." },
                { name: "email", type: "string (email)", required: false, constraints: "max 191 chars", description: "Email pelamar." },
                { name: "batchClass", type: "string", required: false, constraints: "max 80 chars", description: "Tahun angkatan lulus." },
                { name: "portfolioUrl", type: "string", required: false, constraints: "max 500 chars", description: "Tautan portofolio kandidat." },
                { name: "coverNote", type: "string", required: false, constraints: "max 2000 chars", description: "Ringkasan pengantar lamaran." },
                { name: "cv", type: "binary (PDF)", required: false, constraints: "max 3 MB, magic %PDF-", description: "Berkas CV dalam format PDF asli." },
                { name: "website", type: "string", required: false, constraints: "wajib kosong", description: "Field honeypot anti-spam bot." },
              ],
              responseStatus: 201,
              responseSchemaName: "ApiEnvelope<{ trackingCode: string, status: 'NEW' }>",
              responseFields: [
                { name: "trackingCode", type: "string", description: "Kode unik pelacakan status lamaran (mis. BKK-2026-XXXX)." },
                { name: "status", type: "'NEW'", description: "Status awal lamaran." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/public/bkk-applications/track",
            auth: "Public · 15 req/m",
            description: "Melacak progres seleksi lamaran BKK menggunakan kode unik dan nomor WhatsApp.",
            schema: {
              parameters: [
                { name: "code", in: "query", type: "string", required: true, description: "Kode trackingCode pelamar." },
                { name: "whatsapp", in: "query", type: "string", required: false, description: "4 digit akhir / nomor WhatsApp verifikasi." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<TrackedApplication>",
              responseFields: [
                { name: "trackingCode", type: "string", description: "Kode lamaran." },
                { name: "status", type: "ApplicationStatus", description: "NEW | REVIEWING | INTERVIEW | ACCEPTED | REJECTED." },
                { name: "job", type: "{ title, companyName }", description: "Informasi lowongan yang dilamar." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/public/inquiries",
            auth: "Public · 6 req/m",
            description: "Mengirim pesan pertanyaan dari halaman /kontak.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreatePublicInquiryDto",
              requestFields: [
                { name: "firstName", type: "string", required: true, constraints: "2..100 chars", description: "Nama depan pengirim." },
                { name: "lastName", type: "string", required: false, constraints: "max 100 chars", description: "Nama belakang pengirim." },
                { name: "email", type: "string (email)", required: true, constraints: "max 191 chars", description: "Email balasan." },
                { name: "phone", type: "string", required: false, constraints: "max 50 chars", description: "Nomor telepon/WA." },
                { name: "subject", type: "string", required: false, constraints: "max 200 chars", description: "Subjek pesan." },
                { name: "message", type: "string", required: true, constraints: "8..3000 chars", description: "Isi pesan lengkap." },
                { name: "website", type: "string", required: false, constraints: "honeypot", description: "Harus dibiarkan kosong." },
              ],
              responseStatus: 201,
              responseSchemaName: "ApiEnvelope<{ id: string }>",
              responseFields: [
                { name: "id", type: "string", description: "ID pesan masuk tercatat." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/public/extracurriculars/:slug",
            auth: "Public · Cache 60s",
            description: "Mengambil rincian lengkap satu ekstrakurikuler (jadwal, pembina, capaian, objectives, activities, gallery_images).",
            schema: {
              parameters: [
                { name: "slug", in: "path", type: "string", required: true, description: "Slug atau ID ekstrakurikuler." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<Extracurricular>",
              responseFields: [
                { name: "title / category / schedule / coachName / achievementsNote", type: "string", description: "Informasi inti kegiatan ekstrakurikuler." },
                { name: "objectives / activities / gallery_images", type: "string[]", description: "Daftar fokus pembinaan, agenda rutin & galeri." },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: "api-admin-crud-schemas",
    tab: "api",
    group: "Domain Endpoints",
    eyebrow: "Admin CMS Schemas",
    title: "Admin CMS Feature Schemas",
    subtitle:
      "Skema DTO lengkap untuk Pengumuman, Berita, Prestasi, Jurusan, BKK, Guru, Sarana, Mitra, dan Pengaturan.",
    iconName: "code",
    intro:
      "Seluruh endpoint di bawah memerlukan Bearer JWT dan divalidasi oleh ValidationPipe (forbidNonWhitelisted: true). Klik 'Skema' pada tiap endpoint untuk melihat struktur field.",
    sections: [
      {
        id: "schemas-publications-bkk",
        title: "Publications, Programs & BKK Schemas",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/admin/announcements",
            auth: "All Admin Roles",
            description: "Membuat pengumuman baru (GET / PATCH / DELETE tersedia pada /admin/announcements/:id).",
            schema: {
              contentType: "application/json",
              requestSchemaName: "UpsertAnnouncementDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "3..255 chars", description: "Judul pengumuman." },
                { name: "summary", type: "string", required: true, constraints: "min 5 chars", description: "Ringkasan singkat kartu." },
                { name: "content", type: "string (HTML)", required: true, constraints: "min 5 chars", description: "Isi lengkap (disanitasi sanitizeRichHtml)." },
                { name: "category", type: "AnnouncementCategory", required: false, constraints: "SPMB|AKADEMIK|BKK|PRESTASI|UMUM", description: "Kategori pengumuman." },
                { name: "priority", type: "AnnouncementPriority", required: false, constraints: "NORMAL|IMPORTANT|URGENT", description: "Tingkat prioritas." },
                { name: "isPinned", type: "boolean", required: false, description: "Sematkan di urutan teratas." },
                { name: "imageUrl", type: "string", required: false, constraints: "max 500 chars", description: "URL poster/gambar pengumuman." },
                { name: "attachmentUrl", type: "string", required: false, constraints: "max 500 chars", description: "URL lampiran PDF surat edaran." },
                { name: "attachmentLabel", type: "string", required: false, constraints: "max 150 chars", description: "Teks tombol unduh lampiran." },
                { name: "status", type: "PublishStatus", required: false, constraints: "DRAFT|PUBLISHED|ARCHIVED", description: "Status tayang." },
                { name: "expiresAt", type: "string (ISO Date)", required: false, description: "Tanggal kedaluwarsa otomatis." },
              ],
              responseStatus: 201,
              responseSchemaName: "ApiEnvelope<Announcement>",
              responseFields: [
                { name: "id / slug", type: "string", description: "Identitas unik dan slug URL otomatis." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/news",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Menerbitkan artikel berita baru (GET / PATCH / DELETE tersedia di /admin/news/:id).",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateNewsDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "4..255 chars", description: "Judul berita." },
                { name: "excerpt", type: "string", required: true, constraints: "min 8 chars", description: "Kutipan pembuka berita." },
                { name: "content", type: "string (HTML)", required: true, constraints: "min 15 chars", description: "Isi artikel rich-text." },
                { name: "category", type: "string", required: true, constraints: "max 80 chars", description: "Kategori berita sekolah." },
                { name: "imageUrl", type: "string", required: true, constraints: "max 500 chars", description: "URL gambar sampul utama." },
                { name: "authorName / authorRole / readTime", type: "string", required: false, description: "Atribusi penulis & estimasi baca." },
                { name: "videoUrl", type: "string", required: false, constraints: "max 500 chars", description: "URL video unggahan MP4/WebM dari Pustaka Media (reusable)." },
                { name: "embedUrl", type: "string", required: false, constraints: "max 12000 chars", description: "Tautan langsung Instagram/YouTube/TikTok atau tempel kode blockquote Instagram." },
                { name: "embedId", type: "string", required: false, description: "ID relasi Pustaka Embed (MediaEmbed) yang dipakai ulang di artikel." },
                { name: "isFeatured", type: "boolean", required: false, description: "Tampilkan di headline beranda." },
                { name: "status", type: "PublishStatus", required: false, constraints: "DRAFT|PUBLISHED|ARCHIVED", description: "Status publikasi." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/bkk-posters",
            auth: "SUPER_ADMIN, BKK_OFFICER",
            description: "Menambah poster lowongan kerja untuk etalase 4-10 poster di bagian atas /bursa-kerja (GET / PATCH / DELETE tersedia di /admin/bkk-posters/:id).",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateBkkPosterDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "3..200 chars", description: "Judul poster lowongan." },
                { name: "companyName", type: "string", required: true, constraints: "2..180 chars", description: "Nama perusahaan/instansi." },
                { name: "category", type: "BkkPosterCategory", required: false, constraints: "LOWONGAN|MAGANG|CAMPUS_HIRING|INFO_BKK", description: "Kategori poster." },
                { name: "imageUrl", type: "string", required: true, constraints: "3..500 chars", description: "URL poster WebP dari Pustaka Media." },
                { name: "caption", type: "string", required: false, constraints: "max 2000 chars", description: "Keterangan singkat posisi & persyaratan." },
                { name: "linkUrl", type: "string", required: false, constraints: "max 500 chars", description: "Tautan pendaftaran atau detail lowongan terkait." },
                { name: "isActive", type: "boolean", required: false, description: "Status tayang (maksimal 10 poster aktif sekaligus)." },
                { name: "sortOrder", type: "integer", required: false, description: "Urutan tampil di grid." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/embeds",
            auth: "All Admin Roles",
            description: "Menyimpan embed sosial (Instagram Reels/Post, YouTube, TikTok) atau video unggahan ke Pustaka Embed agar dapat dipakai ulang (re-use) di berbagai halaman.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateMediaEmbedDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "3..220 chars", description: "Judul konten embed." },
                { name: "sourceUrl", type: "string", required: true, constraints: "5..12000 chars", description: "URL langsung atau kode HTML blockquote Instagram (dinormalisasi aman di server)." },
                { name: "caption", type: "string", required: false, constraints: "max 4000 chars", description: "Deskripsi / ringkasan caption." },
                { name: "targetPages", type: "string[]", required: false, constraints: "home|berita|pengumuman|prestasi|jurusan-pplg|jurusan-teknik-mesin|bursa-kerja|ekstrakurikuler|fasilitas|galeri|guru-staf", description: "Daftar halaman publik tempat embed otomatis tampil." },
                { name: "isActive", type: "boolean", required: false, description: "Status aktif tayang." },
                { name: "sortOrder", type: "integer", required: false, description: "Urutan prioritas tampil." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/achievements",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Mencatat prestasi kejuaraan siswa beserta piagam PDF.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateAchievementDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "3..255 chars", description: "Judul capaian prestasi." },
                { name: "rankTitle", type: "string", required: true, constraints: "2..120 chars", description: "Peringkat juara (mis. Juara 1)." },
                { name: "level", type: "AchievementLevel", required: false, constraints: "KABUPATEN|PROVINSI|NASIONAL|INTERNASIONAL", description: "Tingkat lomba." },
                { name: "year", type: "integer", required: true, constraints: "2000..2100", description: "Tahun perolehan." },
                { name: "competitionName / organizer / studentNames", type: "string", required: true, description: "Nama ajang, penyelenggara & daftar siswa." },
                { name: "programId", type: "string", required: false, description: "Relasi ID Program Keahlian." },
                { name: "description", type: "string", required: true, constraints: "min 5 chars", description: "Deskripsi prestasi." },
                { name: "imageUrl / certificateUrl", type: "string", required: false, constraints: "max 500 chars", description: "Foto dokumentasi & file piagam PDF." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/bkk-jobs",
            auth: "SUPER_ADMIN, BKK_OFFICER",
            description: "Membuat lowongan kerja atau magang industri baru di BKK.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateBkkJobDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "3..220 chars", description: "Posisi pekerjaan." },
                { name: "companyName", type: "string", required: true, constraints: "2..180 chars", description: "Nama perusahaan mitra." },
                { name: "major", type: "JobMajor", required: false, constraints: "SEMUA|PPLG|TEKNIK_MESIN", description: "Kualifikasi jurusan." },
                { name: "jobType", type: "JobType", required: false, constraints: "FULL_TIME|MAGANG_PKL", description: "Jenis kontrak." },
                { name: "location / salaryRange / quota / deadlineLabel", type: "string", required: true, description: "Informasi penempatan, gaji, kuota & batas akhir." },
                { name: "summary", type: "string", required: true, constraints: "min 5 chars", description: "Deskripsi lowongan." },
                { name: "skills / requirements / documents", type: "string[]", required: false, description: "Daftar keahlian, syarat & berkas." },
                { name: "status", type: "JobStatus", required: false, constraints: "OPEN|CLOSED|DRAFT", description: "Status lowongan." },
              ],
            },
          },
          {
            method: "PATCH",
            path: "/api/v1/admin/bkk-applications/:id",
            auth: "SUPER_ADMIN, BKK_OFFICER",
            description: "Memperbarui status seleksi pelamar BKK dan catatan internal wawancara.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "PatchBkkApplicationDto",
              parameters: [
                { name: "id", in: "path", type: "string", required: true, description: "ID lamaran BKK." },
              ],
              requestFields: [
                { name: "status", type: "ApplicationStatus", required: false, constraints: "NEW|REVIEWING|INTERVIEW|ACCEPTED|REJECTED", description: "Status seleksi kandidat." },
                { name: "adminNotes", type: "string", required: false, description: "Catatan internal koordinator BKK." },
              ],
            },
          },
        ],
      },
      {
        id: "schemas-profile-system",
        title: "School Profile, Settings & Users Schemas",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/admin/teachers",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Menambah data guru/staf sekaligus penempatan di Bagan Organisasi.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateTeacherDto",
              requestFields: [
                { name: "fullName", type: "string", required: true, constraints: "2..160 chars", description: "Nama lengkap beserta gelar." },
                { name: "roleTitle", type: "string", required: true, constraints: "max 160 chars", description: "Jabatan struktural / guru mapel." },
                { name: "unit", type: "string", required: true, constraints: "max 120 chars", description: "Unit kerja / kelompok keahlian." },
                { name: "isLeadership", type: "boolean", required: false, description: "Tampilkan pada bagan struktur pimpinan." },
                { name: "orgTier", type: "integer", required: false, constraints: "1..4", description: "Tingkat hierarki bagan (1 = Kepsek)." },
                { name: "reportsToId", type: "string", required: false, description: "ID atasan langsung pada tabel teachers_staff." },
                { name: "nipNuptk / education / expertise / experience / bio / photoUrl", type: "string", required: false, description: "Biodata lengkap halaman profil." },
              ],
            },
          },
          {
            method: "PUT",
            path: "/api/v1/admin/settings/:key",
            auth: "SUPER_ADMIN, SPMB_PANITIA",
            description: "Memperbarui objek JSON pengaturan sekolah (spmb_config, general_info, contact_info, hero_stats).",
            schema: {
              contentType: "application/json",
              requestSchemaName: "UpdateSettingDto",
              parameters: [
                { name: "key", in: "path", type: "string", required: true, description: "Kunci grup pengaturan (mis. spmb_config)." },
              ],
              requestFields: [
                { name: "value", type: "Record<string, unknown>", required: true, description: "Objek JSON pasangan key-value pengaturan." },
                { name: "description", type: "string", required: false, constraints: "max 255 chars", description: "Catatan fungsi grup pengaturan." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/users",
            auth: "SUPER_ADMIN",
            description: "Membuat akun operator admin baru.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateAdminUserDto",
              requestFields: [
                { name: "email", type: "string (email)", required: true, constraints: "max 191 chars", description: "Email login operator." },
                { name: "password", type: "string", required: true, constraints: "8..128 chars", description: "Password awal (di-hash Argon2id)." },
                { name: "fullName", type: "string", required: true, constraints: "2..150 chars", description: "Nama lengkap operator." },
                { name: "role", type: "AdminRole", required: true, constraints: "SUPER_ADMIN|HUMAS_EDITOR|BKK_OFFICER|SPMB_PANITIA", description: "Hak akses role." },
                { name: "isActive", type: "boolean", required: false, description: "Status aktif akun." },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: "api-media-and-markdown-docs",
    tab: "api",
    group: "Media & Docs Upload",
    eyebrow: "Drive & .md Upload API",
    title: "Media Drive & Markdown (.md) Upload API",
    subtitle:
      "Skema upload biner gambar/PDF ke Pustaka Media serta upload file dokumentasi .md / skema OpenAPI ke portal.",
    iconName: "harddrive",
    intro:
      "Backend mendukung dua pipeline unggahan terpisah: MediaController untuk aset gambar WebP/PDF, dan DocsController untuk unggahan dokumentasi teknis .md, .markdown, .txt, .json, dan .yaml.",
    sections: [
      {
        id: "markdown-upload-endpoints",
        title: "Markdown (.md) & OpenAPI Upload Endpoints",
        endpoints: [
          {
            method: "POST",
            path: "/api/v1/admin/docs/upload",
            auth: "All Admin Roles",
            description: "Mengunggah file .md, .markdown, .txt, .json, atau .yaml (maks 5 MB) ke database & /uploads/docs/.",
            schema: {
              contentType: "multipart/form-data",
              requestSchemaName: "UploadDocMultipart",
              requestFields: [
                { name: "file", type: "binary (.md|.markdown|.txt|.json|.yaml)", required: true, constraints: "max 5 MB, UTF-8 murni", description: "Berkas dokumentasi atau spesifikasi JSON." },
                { name: "title", type: "string", required: false, constraints: "max 220 chars", description: "Judul halaman (otomatis diambil dari # H1 jika kosong)." },
                { name: "tab", type: "'guide' | 'api' | 'tech'", required: false, description: "Tab tujuan penempatan di /admin/panduan (default: 'api')." },
                { name: "groupName", type: "string", required: false, constraints: "max 100 chars", description: "Nama grup di sidebar kiri (default: 'Dokumen .md')." },
                { name: "summary", type: "string", required: false, constraints: "max 400 chars", description: "Subjudul ringkas halaman." },
                { name: "openapiSpec", type: "string (JSON)", required: false, description: "String JSON skema OpenAPI opsional pendamping dokumen." },
              ],
              responseStatus: 201,
              responseSchemaName: "ApiEnvelope<ApiDocDocument>",
              responseFields: [
                { name: "id / slug", type: "string", description: "ID dan slug dokumen." },
                { name: "content", type: "string (Markdown)", description: "Isi Markdown ternormalisasi." },
                { name: "fileUrl", type: "string", description: "URL statis berkas .md di /uploads/docs/YYYY/MM/..." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/docs/markdown",
            auth: "All Admin Roles",
            description: "Menyimpan dokumentasi Markdown & skema OpenAPI langsung dari payload JSON.",
            schema: {
              contentType: "application/json",
              requestSchemaName: "CreateMarkdownDocDto",
              requestFields: [
                { name: "title", type: "string", required: true, constraints: "2..220 chars", description: "Judul dokumen." },
                { name: "content", type: "string", required: true, constraints: "min 5 chars", description: "Teks lengkap Markdown." },
                { name: "tab", type: "'guide' | 'api' | 'tech'", required: false, description: "Target tab navigasi." },
                { name: "groupName", type: "string", required: false, constraints: "max 100 chars", description: "Kelompok sidebar." },
                { name: "openapiSpec", type: "object", required: false, description: "Objek JSON skema OpenAPI opsional." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/admin/docs",
            auth: "All Admin Roles",
            description: "Mengambil daftar seluruh dokumen .md yang telah diunggah (?tab=&q=). Unduh mentah tersedia di /admin/docs/:id/raw.",
            schema: {
              parameters: [
                { name: "tab", in: "query", type: "'guide'|'api'|'tech'", required: false, description: "Filter berdasarkan tab." },
                { name: "q", in: "query", type: "string", required: false, description: "Kata kunci pencarian." },
              ],
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<ApiDocDocument[]>",
              responseFields: [
                { name: "data", type: "ApiDocDocument[]", description: "Koleksi dokumen beserta informasi pengunggah." },
              ],
            },
          },
          {
            method: "DELETE",
            path: "/api/v1/admin/docs/:id",
            auth: "SUPER_ADMIN, HUMAS_EDITOR",
            description: "Menghapus dokumen .md dari MySQL dan menghapus salinan fisiknya di disk.",
          },
        ],
        codeBlocks: [
          {
            label: "Upload .md via cURL",
            language: "bash",
            code: `curl -X POST http://localhost:4000/api/v1/admin/docs/upload \\
  -H "Authorization: Bearer <ACCESS_TOKEN>" \\
  -F "file=@./docs/OPENAPI_SCHEMA_CATALOG.md" \\
  -F "tab=api" \\
  -F "groupName=Katalog Skema"`,
          },
        ],
      },
      {
        id: "media-drive-endpoints",
        title: "Media Drive Endpoints (/admin/media)",
        endpoints: [
          {
            method: "GET",
            path: "/api/v1/admin/media/policy",
            auth: "All Admin Roles",
            description: "Membaca kebijakan pengaman media aktif dari school_settings['media_upload_policy'] (toggle unggah video, batas MB video/gambar/PDF, toggle embed eksternal).",
            schema: {
              responseStatus: 200,
              responseSchemaName: "ApiEnvelope<MediaUploadPolicy>",
              responseFields: [
                { name: "allowVideoUpload", type: "boolean", description: "Sakelar pengaman on/off unggahan video MP4/WebM." },
                { name: "maxVideoSizeMb", type: "integer (1..50)", description: "Batas maksimum ukuran video (default 25 MB)." },
                { name: "maxImageSizeMb / maxDocSizeMb", type: "integer", description: "Batas maksimum ukuran gambar dan PDF." },
                { name: "allowExternalEmbeds", type: "boolean", description: "Sakelar pengaman tampilkan/sembunyikan embed eksternal (IG/YT/TikTok)." },
              ],
            },
          },
          {
            method: "POST",
            path: "/api/v1/admin/media/upload",
            auth: "All Admin Roles",
            description: "Unggah foto JPG/PNG/WebP (auto WebP <=1920px), dokumen PDF, atau video MP4/WebM sesuai batas & pengaman di /admin/pengaturan.",
            schema: {
              contentType: "multipart/form-data",
              requestSchemaName: "MediaUploadMultipart",
              requestFields: [
                { name: "file", type: "binary (image/pdf/video)", required: true, constraints: "verified magic bytes (ftyp/EBML/%PDF/WebP/PNG/JPG)", description: "Berkas gambar, PDF, atau video MP4/WebM asli." },
                { name: "folder", type: "string", required: false, constraints: "a-z0-9-_", description: "Nama folder pengelompokan di Pustaka." },
              ],
              responseStatus: 201,
              responseSchemaName: "ApiEnvelope<MediaAsset>",
              responseFields: [
                { name: "url / fullUrl", type: "string", description: "Path relatif /uploads/... dan URL absolut." },
                { name: "width / height / sizeBytes", type: "integer", description: "Dimensi hasil optimasi Sharp dan ukuran byte." },
              ],
            },
          },
          {
            method: "GET",
            path: "/api/v1/admin/media/library",
            auth: "All Admin Roles",
            description: "Paginasi & pencarian aset Pustaka Media (?q=&folder=&type=all|image|pdf|video&skip=0&take=30).",
          },
        ],
      },
    ],
  },

  // =========================================================================
  // TAB 3: DEVELOPER & CODING (PETA FILE, RESEP CODING, SKEMA DB, RUNBOOK)
  // =========================================================================
  {
    id: "tech-file-map",
    tab: "tech",
    group: "Panduan Coding",
    eyebrow: "Panduan Coding",
    title: "Peta Kode: Ubah X di File Mana?",
    subtitle:
      "Kompas cepat menuju file sumber yang tepat untuk modifikasi fitur, desain, skema, dan keamanan.",
    iconName: "compass",
    intro:
      "Memori arsitektur lengkap tersimpan permanen di folder `docs/PROJECT_AI_KNOWLEDGE_BASE.md`, `docs/OPENAPI_SCHEMA_CATALOG.md`, dan aturan AI `AGENTS.md`.",
    sections: [
      {
        id: "kompas-modifikasi-cepat",
        title: "Tabel Lokasi File Berdasarkan Kebutuhan",
        table: {
          headers: ["Kebutuhan Modifikasi", "File Sumber", "Catatan Teknis"],
          rows: [
            ["Aturan AI & Standar Skema Wajib", "AGENTS.md & docs/*.md", "Wajib diperbarui setiap menambah fitur atau endpoint baru."],
            ["Spesifikasi JSON OpenAPI 3.1.0", "backend/src/modules/docs/openapi.spec.ts", "Melayani GET /api/v1/docs/openapi.json secara live."],
            ["Warna tema hijau/emas, font & variabel grafik", "frontend/app/globals.css", "Ubah --marhas-primary, --marhas-accent, --chart-1..5, dan blok .dark."],
            ["Bagan struktur organisasi guru", "frontend/components/ManagementOrgTree.tsx", "Berdasarkan orgTier (1..4) dan reportsToId."],
            ["Tambah menu baru di Sidebar Admin", "frontend/components/admin/AdminShell.tsx", "Tambahkan item ke array NAV_ITEMS beserta daftar roles."],
            ["Dropdown status modern anti-terpotong", "frontend/components/admin/AdminSelect.tsx", "Dirender dengan createPortal ke document.body."],
            ["Grafik donat Kesiapan Modul", "frontend/components/ui/c-chart-21.tsx", "Data disuplai dari AdminCmsService.getDashboardStats()."],
            ["Batas MB foto/PDF & kompresi WebP", "backend/src/modules/media/media.service.ts", "Sharp resize width: 1920, quality: 84."],
            ["Pesan error Bahasa Indonesia & kode ERR", "backend/src/common/filters/all-exceptions.filter.ts", "Tambahkan label kolom baru ke konstanta FIELD_LABELS."],
          ],
        },
      },
    ],
  },
  {
    id: "tech-coding-backend",
    tab: "tech",
    group: "Panduan Coding",
    eyebrow: "Panduan Coding",
    title: "Resep Coding Backend & Prisma",
    subtitle:
      "Pola standar menambah model Prisma, validasi DTO, sanitasi HTML, invalidasi cache, dan sinkronisasi OpenAPI.",
    iconName: "code",
    intro:
      "Sesuai aturan di AGENTS.md, setiap penambahan fitur wajib menyertakan class DTO tervalidasi, pemanggilan afterWrite(), serta pembaruan skema OpenAPI.",
    sections: [
      {
        id: "resep-endpoint-nestjs",
        title: "Pola Standar DTO + Service + Controller",
        codeBlocks: [
          {
            label: "1. DTO (admin.dto.ts)",
            language: "ts",
            code: `export class CreateAgendaDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(5)
  description!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}`,
          },
          {
            label: "2. Service (admin.service.ts)",
            language: "ts",
            code: `async createAgenda(dto: CreateAgendaDto, user: AuthenticatedUser, ip?: string) {
  const created = await this.prisma.agenda.create({
    data: {
      title: sanitizePlainText(dto.title),
      description: sanitizePlainText(dto.description),
      isActive: dto.isActive ?? true,
    },
  });

  await this.afterWrite({
    user,
    action: 'AGENDA_CREATE',
    entity: 'agendas',
    entityId: created.id,
    summary: \`Menambahkan agenda "\${created.title}"\`,
    ip,
  });

  return created;
}`,
          },
          {
            label: "3. Controller (admin.controller.ts)",
            language: "ts",
            code: `@Roles(AdminRole.SUPER_ADMIN, AdminRole.HUMAS_EDITOR)
@Post('agendas')
createAgenda(
  @Body() dto: CreateAgendaDto,
  @CurrentUser() user: AuthenticatedUser,
  @Req() req: AuthenticatedRequest,
) {
  return this.adminService.createAgenda(dto, user, req.ip);
}`,
          },
        ],
      },
    ],
  },
  {
    id: "tech-coding-frontend",
    tab: "tech",
    group: "Panduan Coding",
    eyebrow: "Panduan Coding",
    title: "Resep Coding Frontend & UI Admin",
    subtitle:
      "Pola SSR cepat dengan serverFetch serta standar komponen AdminSelect, confirmAction, dan showErrorToast.",
    iconName: "wrench",
    intro:
      "Seluruh halaman ruang kerja /admin/* menggunakan hook useAdmin() untuk autentikasi otomatis, modal konfirmasi aksi penting, dan toast diagnostik.",
    sections: [
      {
        id: "pola-kode-frontend",
        title: "SSR Fetch vs Admin Mutation",
        codeBlocks: [
          {
            label: "Public SSR (page.tsx)",
            language: "tsx",
            code: `import { serverFetch } from "@/lib/server-api";
import { resolveMediaUrl } from "@/lib/api";

export default async function PublicSection() {
  const items = (await serverFetch<NewsItem[]>("/public/news?limit=6")) ?? [];
  return items.map((n) => (
    <img key={n.id} src={resolveMediaUrl(n.imageUrl)} alt={n.title} />
  ));
}`,
          },
          {
            label: "Admin Mutation & Confirm",
            language: "tsx",
            code: `const { adminRequest, confirmAction, showToast, showErrorToast } = useAdmin();

async function handleDelete(id: string, name: string) {
  const accepted = await confirmAction({
    title: "Hapus Data Ini?",
    description: \`Data "\${name}" akan dihapus permanen.\`,
    confirmLabel: "Ya, Hapus",
    tone: "danger",
    badgeText: "Permanen",
  });
  if (!accepted) return;

  try {
    await adminRequest(\`/admin/news/\${id}\`, { method: "DELETE" });
    showToast("Data berhasil dihapus.");
  } catch (err) {
    showErrorToast(err, "Gagal menghapus data.");
  }
}`,
          },
        ],
      },
    ],
  },
  {
    id: "tech-database-schema",
    tab: "tech",
    group: "Infrastruktur",
    eyebrow: "Infrastruktur",
    title: "Skema 24 Model & 9 Migrasi",
    subtitle:
      "Pemetaan 24 model tabel MySQL Prisma (termasuk BkkPoster, MediaEmbed & ApiDocDocument), 15 enum, dan indeks komposit.",
    iconName: "database",
    intro:
      "Skema backend/prisma/schema.prisma memuat 24 model relasional dengan 9 migrasi berurutan untuk performa tinggi.",
    sections: [
      {
        id: "ringkasan-22-model",
        title: "Daftar 24 Model Prisma",
        table: {
          headers: ["Domain", "Model Prisma", "Indeks Utama"],
          rows: [
            ["Auth & Audit", "User, AdminSession, AuditLog", "[role, isActive], [revokedAt, expiresAt], [refreshTokenHash], [createdAt]"],
            ["Media, Embed & Docs", "MediaAsset, MediaEmbed, ApiDocDocument", "[folder, createdAt], [isActive, sortOrder], [platform, isActive], [tab, groupName, createdAt]"],
            ["Publikasi", "Announcement, NewsArticle, Achievement", "[status, isPinned, publishedAt], [status, expiresAt, publishedAt], [embedId]"],
            ["Akademik", "Program, ProgramProject", "[isActive, sortOrder], [programId, sortOrder]"],
            ["Karier BKK", "IndustryPartner, BkkJob, BkkApplication, BkkPoster", "[status, createdAt], [status, major, jobType], [jobId, status], [isActive, sortOrder]"],
            ["Profil", "TeacherStaff, Facility, Extracurricular, GalleryItem", "[isActive, orgTier, sortOrder], [isActive, campus, sortOrder]"],
            ["Layanan", "Testimonial, Faq, ContactInquiry, SchoolSetting, AnalyticsEventDaily", "[status, createdAt], @@unique([eventDate, metricKey])"],
          ],
        },
      },
    ],
  },
  {
    id: "tech-deploy-railway-vps",
    tab: "tech",
    group: "Infrastruktur",
    eyebrow: "Infrastruktur",
    title: "Environment, Railway & VPS",
    subtitle:
      "Validasi ketat env.validation.ts, panduan deploy 2 service di Railway + Volume, serta setup VPS Nginx/PM2.",
    iconName: "server",
    intro:
      "Baik berkas gambar/PDF di Pustaka Media maupun berkas .md yang diunggah disimpan di dalam UPLOAD_DIR (/app/storage/uploads pada Railway Volume).",
    sections: [
      {
        id: "validasi-env-utama",
        title: "Variabel Environment Kritis",
        table: {
          headers: ["Variabel", "Workspace", "Aturan Wajib"],
          rows: [
            ["DATABASE_URL", "backend", "Harus diawali mysql:// (di Railway isi ${{MySQL.MYSQL_URL}})."],
            ["JWT_ACCESS_SECRET & JWT_REFRESH_SECRET", "backend", "Minimal 32 karakter dan wajib berbeda satu sama lain."],
            ["CORS_ORIGINS", "backend", "Origin frontend dipisahkan koma tanpa garis miring di akhir."],
            ["UPLOAD_DIR", "backend", "Di Railway wajib /app/storage/uploads sesuai Mount Path Volume."],
            ["NEXT_PUBLIC_API_URL & NEXT_PUBLIC_BACKEND_ORIGIN", "frontend", "Ditanam saat next build; klik Redeploy frontend jika diubah."],
          ],
        },
      },
    ],
  },
  {
    id: "tech-emergency-runbook",
    tab: "tech",
    group: "Playbook Darurat",
    eyebrow: "Playbook Darurat",
    title: "Playbook Insiden & Debug Cepat",
    subtitle:
      "Perintah instan untuk reset password Super Admin, membuka lockout 15 menit, dan melacak kode ERR-XXXX.",
    iconName: "shield",
    intro:
      "Simpan kumpulan skrip darurat ini untuk penanganan insiden cepat di terminal lokal, VPS, maupun Railway Shell.",
    sections: [
      {
        id: "reset-password-dan-unlock",
        title: "Reset Password Darurat & Unlock Akun",
        codeBlocks: [
          {
            label: "Reset Super Admin (Node CLI)",
            language: "bash",
            code: `cd backend
node -e '
const argon2 = require("argon2");
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const hash = await argon2.hash("PasswordBaruDarurat#2027!", {
    type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1
  });
  await p.user.update({
    where: { email: "admin@smkmarhas.sch.id" },
    data: { passwordHash: hash, isActive: true, failedLoginCount: 0, lockedUntil: null }
  });
  console.log("Password Super Admin berhasil direset!");
})().finally(() => p.$disconnect());
'`,
          },
          {
            label: "Unlock Akun 15m (SQL)",
            language: "sql",
            code: `UPDATE users
SET failed_login_count = 0, locked_until = NULL
WHERE email = 'humas@smkmarhas.sch.id';`,
          },
        ],
      },
    ],
  },
];

/**
 * Mengonversi teks Markdown (.md) unggahan dari backend menjadi struktur DocSection[]
 * agar otomatis mendapat TOC "Di halaman ini", tabel bergaya OpenAI, dan blok kode bertombol Salin.
 */
export function parseUploadedMarkdownToSections(
  markdown: string,
  openapiSpec?: Record<string, unknown> | null,
): DocSection[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sections: DocSection[] = [];

  let current: DocSection = {
    id: "ringkasan-dokumen",
    title: "Ringkasan Dokumen",
    paragraphs: [],
    steps: [],
    codeBlocks: [],
    callouts: [],
  };

  let inCode = false;
  let codeLang = "text";
  let codeBuffer: string[] = [];
  let tableBuffer: string[] = [];

  const flushTable = () => {
    if (tableBuffer.length >= 2) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());

      const headers = parseRow(tableBuffer[0]);
      const bodyStart = /^[\s|:-]+$/.test(tableBuffer[1]) ? 2 : 1;
      const rows = tableBuffer.slice(bodyStart).map(parseRow);
      if (headers.length > 0 && rows.length > 0) {
        current.table = { headers, rows };
      }
    }
    tableBuffer = [];
  };

  const pushCurrentIfNotEmpty = () => {
    flushTable();
    const hasContent =
      (current.paragraphs && current.paragraphs.length > 0) ||
      (current.steps && current.steps.length > 0) ||
      (current.codeBlocks && current.codeBlocks.length > 0) ||
      (current.callouts && current.callouts.length > 0) ||
      Boolean(current.table);
    if (hasContent) {
      sections.push(current);
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (trimmed.startsWith("```")) {
      flushTable();
      if (!inCode) {
        inCode = true;
        codeLang = trimmed.replace(/^```/, "").trim() || "text";
        codeBuffer = [];
      } else {
        inCode = false;
        current.codeBlocks = current.codeBlocks || [];
        current.codeBlocks.push({
          label: codeLang.toUpperCase(),
          language: codeLang,
          code: codeBuffer.join("\n"),
        });
        codeBuffer = [];
      }
      continue;
    }

    if (inCode) {
      codeBuffer.push(rawLine);
      continue;
    }

    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      tableBuffer.push(trimmed);
      continue;
    } else if (tableBuffer.length > 0) {
      flushTable();
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();
      if (level === 1 && sections.length === 0 && (!current.paragraphs || current.paragraphs.length === 0)) {
        // Lewati H1 pembuka karena sudah tampil sebagai judul utama halaman
        continue;
      }
      pushCurrentIfNotEmpty();
      const slugId =
        headingText
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || `bagian-${sections.length + 1}`;
      current = {
        id: `${slugId}-${sections.length + 1}`,
        title: headingText,
        paragraphs: [],
        steps: [],
        codeBlocks: [],
        callouts: [],
      };
      continue;
    }

    if (!trimmed || trimmed === "---") {
      continue;
    }

    if (trimmed.startsWith(">")) {
      current.callouts = current.callouts || [];
      current.callouts.push({
        tone: "info",
        text: trimmed.replace(/^>\s*/, ""),
      });
      continue;
    }

    if (/^(\d+\.|[-*])\s+/.test(trimmed)) {
      current.steps = current.steps || [];
      current.steps.push(trimmed.replace(/^(\d+\.|[-*])\s+/, ""));
      continue;
    }

    current.paragraphs = current.paragraphs || [];
    current.paragraphs.push(trimmed);
  }

  pushCurrentIfNotEmpty();

  if (openapiSpec && Object.keys(openapiSpec).length > 0) {
    sections.push({
      id: "lampiran-openapi-schema",
      title: "Lampiran Skema OpenAPI / JSON",
      paragraphs: [
        "Skema mesin terstruktur yang dilampirkan bersama dokumen ini:",
      ],
      codeBlocks: [
        {
          label: "OpenAPI / JSON Schema",
          language: "json",
          code: JSON.stringify(openapiSpec, null, 2),
        },
      ],
    });
  }

  if (sections.length === 0) {
    sections.push({
      id: "isi-dokumen",
      title: "Isi Dokumen",
      paragraphs: [markdown],
    });
  }

  return sections;
}

export function formatDocPageAsMarkdown(page: DocPageItem): string {
  if (page.isUploadedDoc && page.uploadedMeta?.rawMarkdown) {
    return page.uploadedMeta.rawMarkdown;
  }

  const lines: string[] = [
    `# ${page.title}`,
    `> ${page.subtitle}`,
    "",
    page.intro,
    "",
  ];

  for (const section of page.sections) {
    lines.push(`## ${section.title}`, "");
    if (section.paragraphs) {
      for (const p of section.paragraphs) {
        lines.push(p, "");
      }
    }
    if (section.steps) {
      section.steps.forEach((step, idx) => {
        lines.push(`${idx + 1}. ${step}`);
      });
      lines.push("");
    }
    if (section.table) {
      lines.push(`| ${section.table.headers.join(" | ")} |`);
      lines.push(`| ${section.table.headers.map(() => "---").join(" | ")} |`);
      for (const row of section.table.rows) {
        lines.push(`| ${row.join(" | ")} |`);
      }
      lines.push("");
    }
    if (section.endpoints) {
      for (const ep of section.endpoints) {
        lines.push(`- \`${ep.method} ${ep.path}\` (${ep.auth}): ${ep.description}`);
      }
      lines.push("");
    }
    if (section.codeBlocks) {
      for (const cb of section.codeBlocks) {
        lines.push(`### ${cb.label}`, `\`\`\`${cb.language}`, cb.code, "```", "");
      }
    }
    if (section.callouts) {
      for (const c of section.callouts) {
        lines.push(`> **[${c.tone.toUpperCase()}]** ${c.text}`, "");
      }
    }
  }

  return lines.join("\n").trim();
}
