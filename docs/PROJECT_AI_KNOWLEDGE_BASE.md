# PROJECT AI KNOWLEDGE BASE - SMK MARHAS MARGAHAYU

Dokumen ini adalah **memori arsitektur menyeluruh** proyek monorepo **SMK Marhas Margahayu** (NPSN `20227948`, Kabupaten Bandung, Jawa Barat). Dirancang agar AI Agent maupun engineer manusia langsung memahami 100% isi proyek tanpa kehilangan konteks.

---

## 1. Identitas & Topologi Monorepo

- **Nama Proyek**: Portal Web Resmi, Sistem BKK, Informasi SPMB & Admin CMS SMK Marhas Margahayu
- **Struktur Monorepo**:
  - Root (`/`): Orkestrator skrip `concurrently` (`^10.0.7`) & `cross-env` (`^10.1.0`), aturan `AGENTS.md`, `TECHNICAL_DOCUMENTATION.md`, `RAILWAY_DEPLOYMENT.md`, `VPS_DEPLOYMENT.md`, skrip `scripts/backup-mysql.sh`, dan folder `docs/`.
  - `frontend/`: **Next.js `16.4.6`** (App Router, Turbopack, `cacheComponents: true`), **React `19.3.0`**, **TypeScript `5`**, **Tailwind CSS `4.3.3`**, **shadcn/ui (`new-york`)**, **Recharts `^3.11.3`**, **Lucide React `^1.80.0`**, **Framer Motion `^14.14.0`**, **Lightswind `^3.2.5`**. Memiliki `.npmrc` dengan `legacy-peer-deps=true`. Port default: `3000`.
  - `backend/`: **NestJS `11.0.1`** (Express adapter), **Prisma ORM `6.6.0`**, **MySQL `8.0`**, **Argon2 `^0.45.2`** (`argon2id`), **Helmet `^8.3.0`**, **Sharp `^0.35.6`**, **class-validator** + **class-transformer**, **@nestjs/throttler**, **Passport JWT**. Prefix global: `/api/v1`. Port default: `4000`.

---

## 2. Invarian & Aturan Permanen Proyek (Wajib Dipatuhi)

1. **Bebas Em-Dash (`\u2014`)**: Seluruh teks antarmuka, seed database, respons backend, dan dokumentasi `.md` dilarang memakai *em-dash*.
2. **Real-Time Dashboard Cepat Tanpa Mockup/Bintang AI**: Halaman `/admin` membaca data riil MySQL dari `GET /api/v1/admin/dashboard/stats` (menggabungkan 23 metrik skalar dalam 1 query SQL cepat ber-cache `15s` yang otomatis di-invalidasi saat mutasi tulis, ditambah deduplikasi `fetchDashboardStats` di `AdminProvider` & `router.prefetch("/admin")` di halaman login) serta memvisualisasikan kesiapan modul memakai `frontend/components/ui/c-chart-21.tsx` (`Pattern`).
3. **Konfirmasi Wajib (`confirmAction` & `AdminModal` `confirmClose`)**: Logout sesi admin, perubahan status pelamar BKK, penyimpanan pengaturan live sekolah, pembaruan kurikulum jurusan, ganti kata sandi, pin/arsip pengumuman & berita, seluruh aksi hapus, serta penutupan formulir editor yang memiliki ketikan belum tersimpan wajib memakai modal konfirmasi global `confirmAction(...)` dari `AdminContext` (`frontend/lib/admin-context.tsx`), bukan dialog bawaan browser.
4. **Combobox Modern Berbasis Portal (`AdminSelect` & `EditorialSelect`)**: Dropdown dirender menggunakan `createPortal(..., document.body)` agar tidak pernah terpotong `overflow-hidden` tabel atau kartu, mendukung indikator warna `tone`, pencarian `searchable`, dan navigasi keyboard.
5. **Pustaka Media Seperti Google Drive (`/admin/pustaka`)**: Seluruh foto WebP dan PDF yang diunggah tersimpan di tabel `media_assets` dan dapat dipanggil kembali kapan saja lewat halaman `/admin/pustaka` maupun `MediaPickerModal` pada setiap form editor.
6. **Upload Dokumentasi `.md` & OpenAPI Schema**: Backend menyediakan modul `DocsModule` (`/api/v1/docs/openapi.json` & `/api/v1/admin/docs/*`) untuk melayani spesifikasi OpenAPI 3.1 penuh sekaligus menerima unggahan berkas dokumentasi `.md` / `.json` agar langsung tampil di `/admin/panduan`.
7. **Dual-Audience Error Handling**:
   - `AllExceptionsFilter` (`backend/src/common/filters/all-exceptions.filter.ts`) menerjemahkan validasi `class-validator` & kode Prisma (`P2002`, `P2003`, `P2025`, `P2000`) ke kalimat Bahasa Indonesia yang ramah di field `userMessage`, sekaligus menyertakan `errorCode`, `requestId` (`ERR-XXXXXXXX`), `technicalMessage`, `errors`, dan `details`.
   - `extractErrorDisplay()` (`frontend/lib/api.ts`) menampilkan `userMessage` untuk pengunjung publik dan menambahkan baris diagnostik teknis pada toast admin.
8. **Optimasi Performa Anti-Lag (Desktop & Mobile)**:
   - Indeks komposit MySQL pada seluruh tabel berfrekuensi baca tinggi (migrasi `20261206142000_performance_indexes` & `20261206180000_api_doc_documents`).
   - Cache in-memory `AppCacheService` (`60 detik` untuk `public:*`, `15 detik` untuk `admin:dashboard:stats`) yang otomatis di-invalidasi pada setiap operasi tulis admin (`afterWrite`), pengiriman pesan kontak, maupun lamaran BKK baru.
   - Deduplikasi bundle beranda `frontend/lib/home-bundle.ts` sehingga halaman `/` di mobile hanya menembak 1 request `GET /public/home`, penundaan `page_views` via `requestIdleCallback`, throttling `ResizeObserver` & swipe via `requestAnimationFrame`, `loading="lazy"` pada gambar di bawah lipatan layar, jeda otomatis marquee saat di luar layar, serta mode *auto-sleep* fisika Verlet pada `LanyardBadge` saat kartu diam.
   - Navigasi halaman instan (`scroll-behavior: auto` di `globals.css`) serta dukungan **cubit 2 jari (*pinch-to-zoom*) + geser** di perangkat mobile pada bagan struktur organisasi (`ManagementOrgTree.tsx`).
   - Hash kata sandi memakai `argon2id` penuh, sedangkan refresh token acak 320-bit memakai `sha256` waktu-konstan (`timingSafeEqual` dengan fallback kompatibilitas `$argon2`) + eksekusi tulis sesi/audit paralel (`Promise.all`) agar login admin tetap instan di VM shared CPU.
   - Konversi otomatis seluruh gambar upload ke `WebP` (lebar maks `1920px`, kualitas `84`) via `sharp` dengan header HTTP cache `365 hari immutable`.
   - Mode **Lite Click-to-Load Facade** pada `MediaEmbedPlayer.tsx` & `ReusableEmbedShowcase.tsx` (penundaan fetch via `IntersectionObserver`, `content-visibility: auto`, 0 iframe pihak ketiga saat initial load/scroll, serta maksimal 1 pemutar aktif sekaligus agar RAM mobile tetap ringan).

---

## 3. Peta Lengkap Direktori & Komponen Frontend (`frontend/`)

### 3.1 Route Publik (`frontend/app/*`)
| Route | File Sumber | Data API yang Dipakai |
| :--- | :--- | :--- |
| `/` | `app/page.tsx` | `GET /public/home` |
| `/visi-misi` | `app/visi-misi/page.tsx` | `SettingsContext` (`general_info`) |
| `/jurusan/pplg` | `app/jurusan/pplg/page.tsx` | `GET /public/programs/pplg`, `/public/partners` |
| `/jurusan/teknik-mesin` | `app/jurusan/teknik-mesin/page.tsx` | `GET /public/programs/teknik-mesin`, `/public/partners` |
| `/guru-staf` | `app/guru-staf/page.tsx` | `GET /public/teachers` + komponen `ManagementOrgTree` |
| `/guru-staf/[slug]` | `app/guru-staf/[slug]/page.tsx` | `GET /public/teachers/:slugOrId` |
| `/fasilitas` | `app/fasilitas/page.tsx` | `GET /public/facilities` (`KAMPUS_1` & `KAMPUS_2`) |
| `/ekstrakurikuler` & `/ekstrakurikuler/[slug]` | `app/ekstrakurikuler/...` | `GET /public/extracurriculars` (banner visual full-bleed ke ujung layar + nomor urut ujung `01`) & `GET /public/extracurriculars/:slug` |
| `/prestasi` & `/prestasi/[slug]` | `app/prestasi/...` | `GET /public/achievements` & `/:slugOrId` |
| `/berita` & `/berita/[slug]` | `app/berita/...` | `GET /public/news` & `/:slugOrId`, `POST /public/analytics/hit` |
| `/pengumuman` & `/pengumuman/[slug]` | `app/pengumuman/...` | `GET /public/announcements` & `/:slugOrId` |
| `/bursa-kerja` & `/bursa-kerja/[slug]` | `app/bursa-kerja/...` | `GET /public/bkk-posters`, `GET /public/bkk-jobs`, `GET /public/embeds?page=bursa-kerja`, `POST .../apply`, `GET /public/bkk-applications/track` |
| `/galeri` | `app/galeri/page.tsx` | `GET /public/galleries` (`PHOTO` & `VIDEO`) |
| `/kontak` | `app/kontak/page.tsx` | `POST /public/inquiries` + `SettingsContext` (`contact_info`) |
| `/sitemap.xml` & `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | `GET /public/sitemap-data` |

### 3.2 Route Ruang Kerja Admin (`frontend/app/admin/*`)
Navigasi sidebar & `Ctrl+K` di `AdminShell.tsx` (`NAV_ITEMS`) dipisahkan per **5 kategori grup** (`Utama`, `Publikasi`, `Profil & Aset`, `Karier & Layanan`, dan `Sistem & Referensi` paling bawah):
1. `/admin` (`Ringkasan`): KPI real-time, `c-chart-21`, analitik 7 hari, pesan/lamaran/audit terbaru.
2. `/admin/pengumuman` (`Pengumuman`): Semua role. Mendukung kategori, prioritas, pin, poster `imageUrl`, lampiran PDF, `expiresAt`.
3. `/admin/prestasi` (`Prestasi Siswa`): `SUPER_ADMIN`, `HUMAS_EDITOR`. Mendukung piagam PDF & relasi jurusan.
4. `/admin/berita` (`Berita Sekolah`): `SUPER_ADMIN`, `HUMAS_EDITOR`. Editor `RichContentEditor`.
5. `/admin/jurusan` (`Jurusan & Karya`): `SUPER_ADMIN`, `HUMAS_EDITOR`. Tab Program Keahlian & Karya Siswa.
6. `/admin/bkk` (`Bursa Kerja BKK`): `SUPER_ADMIN`, `BKK_OFFICER`. Lowongan + pipeline pelamar (`AdminSelect` + konfirmasi status penting, catatan internal, WhatsApp, export CSV) + **Tab Poster Lowongan (4-10 poster aktif)** untuk etalase atas `/bursa-kerja`.
7. `/admin/profil-sekolah` (`Profil & Sarana`): `SUPER_ADMIN`, `HUMAS_EDITOR`. 4 Tab: Guru/Hierarki (`orgTier`, `reportsToId`), Sarana (`KAMPUS_1`/`2`), Ekskul, Galeri (`PHOTO`/`VIDEO`).
8. `/admin/pustaka` (`Pustaka Media`): Semua role (hapus khusus Super/Humas). Drive aset gambar, PDF & video `MP4`/`WebM` (terhubung ke pengaman `media_upload_policy`) + **Tab Pustaka Embed Reusable** (`Instagram Reels`, `YouTube`, `TikTok`, `Video`) lintas halaman.
9. `/admin/interaksi` (`Interaksi & Mitra`): Semua role. 4 Tab: Kotak Masuk, Testimoni, Mitra Industri, FAQ.
10. `/admin/pengaturan` (`Pengaturan`): 4 Tab: Pengaturan Sekolah (`spmb_config`, `general_info`, `contact_info`, `hero_stats`, **`media_upload_policy`** untuk toggle on/off & batas MB unggah video serta toggle embed eksternal), Keamanan & Sesi Perangkat, Akun Operator (`SUPER_ADMIN`), Audit Log.
11. `/admin/panduan` (`Panduan & API`): **Posisi paling bawah sidebar (di bawah Pengaturan)**. Referensi bergaya OpenAI/Swagger 3 kolom dengan fitur **Schema Inspector** per endpoint, tombol **OpenAPI JSON**, dan fitur **Unggah Dokumentasi `.md`**.
12. `/admin/login`: Halaman masuk operator.

### 3.3 Pustaka & Komponen Inti Frontend
- `lib/api.ts`: `API_BASE_URL`, `BACKEND_ORIGIN`, `resolveMediaUrl`, `ApiEnvelope<T>`, `ApiError`, `extractErrorDisplay`, `publicFetch`, `publicPost`.
- `lib/server-api.ts`: `serverFetch<T>(path, timeoutMs = 3500)` memakai `INTERNAL_API_URL` untuk SSR cepat.
- `lib/admin-context.tsx`: `AdminProvider` (state `user`, `accessToken` di `sessionStorage`, silent refresh `/auth/refresh` via cookie `marhas_rt`, `adminRequest`, `confirmAction`, `showToast`, `showErrorToast`, `badges`, `isDark`).
- `lib/settings-context.tsx`: `SettingsProvider` penyedia identitas sekolah global.
- `lib/admin-docs-data.ts`: Definisi halaman dokumentasi + skema OpenAPI terstruktur untuk `/admin/panduan`.
- `components/ui/`: `card.tsx`, `chart.tsx`, `skeleton.tsx`, `c-chart-21.tsx`.
- `components/lightswind/`: `toggle-theme.tsx` (`ToggleTheme` dengan animasi View Transitions `animationType="circle-spread"` untuk perpindahan Light/Dark Mode dashboard), `seasonal-hover-cards.tsx`, `sliding-logo-marquee.tsx`.
- `components/student-works/`: Katalog terbuka karya siswa PPLG (`StudentWorksSandbox.tsx` dengan `LazyViewportSlot` per modul untuk performa nol-lag, `three-d-hover-gallery.tsx`, `three-d-image-ring.tsx`, `three-d-marquee.tsx`, `three-d-scroll-trigger.tsx`, `stylish-carousel.tsx`, `ai-code-block.tsx`, `app-dock.tsx`, `invoice-printer.tsx`) serta mode Lensa Zoom Optik CNC & galeri komponen mesin/baut (`precision-lens.tsx`) untuk TMO dan kartu identitas fisika Verlet (`lanyard-badge.tsx`) pada bagian penutup jurusan.
- `components/ProgramCompetenciesShowcase.tsx`: Kartu infografik Kompetensi Inti Jurusan (gaya kapsul progresif untuk PPLG & kartu putih beralas trapesium berundak untuk Teknik Mesin).
- `components/ProgramHeadShowcaseCard.tsx`: Kartu profil Ketua Program Keahlian lengkap dengan foto Kaprog dinamis & ringkasan dual-panel Program & Prospek Karier.
- `components/TmoWorkPrinciplesBoard.tsx`: Papan SOP Prinsip Kerja & Keamanan Bengkel K3/5R berselang-seling untuk Teknik Mesin Plus Otomotif.
- `components/BkkPanduanChevron.tsx`: Alur panduan pelamar BKK bergaya bar chevron berangka & kartu aksen putus-putus pada `/bursa-kerja`.
- `components/admin/`: `AdminShell.tsx`, `AdminPrimitives.tsx`, `AdminModal.tsx`, `AdminSelect.tsx`, `ImageUploadField.tsx`, `DocumentUploadField.tsx`, `MediaPickerModal.tsx`, `RichContentEditor.tsx`.

---

## 4. Peta Lengkap Arsitektur Backend (`backend/`)

### 4.1 Pipeline Request Global (`src/main.ts` & `src/app.module.ts`)
1. `trust proxy = 1` + `helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })` + `cookieParser()` + strict `CORS_ORIGINS`.
2. Static `/uploads/` -> direktori `UPLOAD_DIR` (`maxAge: 365d, immutable: true`).
3. `ThrottlerGuard`: Global `120 req / 60s` per IP.
4. `JwtAuthGuard`: Wajib Bearer token kecuali `@Public()`.
5. `RolesGuard`: Cek `@Roles(...)`, `SUPER_ADMIN` otomatis lolos semua role.
6. `ValidationPipe`: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
7. `ResponseInterceptor`: Membungkus respons sukses menjadi `{ success: true, data, timestamp }`.
8. `AllExceptionsFilter`: Menangani semua exception menjadi JSON dua audiens dengan `requestId` unik (`ERR-XXXXXXXX`).

### 4.2 Modul Backend (`src/modules/*`)
- `health`: `GET /api/v1/health` (`SELECT 1` ke MySQL).
- `auth`: Login Argon2id + lockout 5x/15m, rotasi refresh token cookie `marhas_rt` (`HttpOnly`, `SameSite=None; Secure` saat `NODE_ENV=production`), profil `/auth/me`, ganti sandi `/auth/password`, manajemen sesi `/auth/sessions`.
- `public`: Seluruh endpoint pembacaan konten pengunjung, search global, hit analitik harian, form kontak ber-honeypot, lamar BKK ber-CV PDF maks 3 MB, dan pelacakan `trackingCode`.
- `media`: Upload biner terverifikasi *magic bytes* (`JPG`, `PNG`, `WebP`, `PDF`), kompresi Sharp WebP `<=1920px` kualitas `84`, paginasi Drive `/admin/media/library`, dan hapus berkas fisik.
- `docs`: Melayani antarmuka interaktif **Swagger UI** (`GET /api/v1/docs`, tujuan redirect `302` otomatis dari root URL backend `/`), spesifikasi **OpenAPI 3.1.0** (`GET /api/v1/docs/openapi.json`), serta CRUD & upload berkas dokumentasi **`.md` / `.markdown` / `.json` / `.yaml`** (`GET / POST / PATCH / DELETE /api/v1/admin/docs*`).
- `admin`: 16 grup endpoint manajemen CMS sekolah + `GET /admin/dashboard/stats` + export CSV pelamar BKK anti-formula-injection.

---

## 5. Daftar 24 Model Database Prisma & 15 Enum (`backend/prisma/schema.prisma`)

### 5.1 Daftar 24 Model (Tabel MySQL)
1. `User` (`users`): Akun admin, role, status aktif, `failedLoginCount`, `lockedUntil`.
2. `AdminSession` (`admin_sessions`): Hash refresh token (`sha256` waktu-konstan untuk sesi baru + kompatibilitas mundur `$argon2id`) per perangkat, IP, User-Agent, `expiresAt`, `revokedAt`.
3. `AuditLog` (`audit_logs`): Pencatatan seluruh aksi sensitif & mutasi CMS.
4. `MediaAsset` (`media_assets`): Katalog berkas WebP, PDF, dan video MP4/WebM beserta dimensi, byte size, dan folder.
5. `ApiDocDocument` (`api_doc_documents`): Katalog dokumentasi teknis `.md` & skema OpenAPI yang diunggah lewat backend.
6. `Announcement` (`announcements`): Pengumuman resmi ber-pin, prioritas, gambar poster, lampiran PDF, dan `expiresAt`.
7. `Program` (`programs`): Program keahlian (`PPLG`, `TEKNIK_MESIN`), kuota, kaprog, JSON kompetensi/karier/alat.
8. `ProgramProject` (`program_projects`): Portofolio karya siswa per jurusan.
9. `Achievement` (`achievements`): Prestasi lomba Kabupaten s.d. Internasional + sertifikat PDF.
10. `NewsArticle` (`news_articles`): Artikel berita kaya HTML + `viewsCount`, video unggahan (`videoUrl`), embed langsung (`embedUrl`), dan relasi `MediaEmbed` reusable (`embedId`).
11. `IndustryPartner` (`industry_partners`): Mitra DUDI & penempatan baris marquee (`1` atau `2`).
12. `BkkJob` (`bkk_jobs`): Lowongan kerja/magang BKK beserta array `skills`, `requirements`, `documents`.
13. `BkkApplication` (`bkk_applications`): Lamaran kerja dengan `trackingCode` unik, CV PDF, status seleksi, `adminNotes`.
14. `BkkPoster` (`bkk_posters`): Etalase poster lowongan kerja & magang BKK (4-10 poster aktif di hero atas `/bursa-kerja`) dengan CRUD penuh.
15. `MediaEmbed` (`media_embeds`): Pustaka Embed reusable lintas halaman (Instagram Reels/Post, YouTube, TikTok, Video Upload) dengan array `targetPages` JSON.
16. `TeacherStaff` (`teachers_staff`): Direktori guru & staf dengan self-relation `OrgHierarchy` (`orgTier`, `reportsToId`).
17. `Facility` (`facilities`): Sarana sekolah berdasar `campus` (`KAMPUS_1` / `KAMPUS_2`).
18. `Extracurricular` (`extracurriculars`): Ekstrakurikuler, jadwal, pembina, tujuan, aktivitas.
19. `GalleryItem` (`gallery_items`): Dokumentasi `PHOTO` & `VIDEO` (`video_url`).
20. `Testimonial` (`testimonials`): Kutipan alumni, siswa, dan mitra industri.
21. `Faq` (`faqs`): Tanya jawab umum & SPMB.
22. `ContactInquiry` (`contact_inquiries`): Pesan masuk publik & catatan internal staf.
23. `SchoolSetting` (`school_settings`): Konfigurasi JSON (`general_info`, `contact_info`, `spmb_config`, `hero_stats`, `home_stats`, `media_upload_policy`).
24. `AnalyticsEventDaily` (`analytics_events_daily`): Counter harian unik per `(eventDate, metricKey)`.

### 5.2 Daftar 15 Enum
`AdminRole`, `PublishStatus`, `AnnouncementCategory`, `AnnouncementPriority`, `AchievementLevel`, `JobMajor`, `JobType`, `JobStatus`, `ApplicationStatus`, `InquiryStatus`, `gallery_items_media_type`, `facilities_campus`, `extracurriculars_status`, `BkkPosterCategory`, `EmbedPlatform`.

### 5.3 Urutan 9 Migrasi Prisma
1. `20261129175328_init_smk_marhas`
2. `20261204132400_phase2_zero_gap_upgrades`
3. `20261204150000_phase3_visual_overhaul`
4. `20261205003000_facility_campus_and_gallery_video`
5. `20261206101000_teacher_hierarchy_biodata`
6. `20261206124500_announcement_image_url`
7. `20261206142000_performance_indexes`
8. `20261206180000_api_doc_documents`
9. `20261207080000_bkk_posters_media_embeds_video`

---

## 6. Deployment & Akun Seed Bawaan

- **Railway**: 1 MySQL + Service `backend` (`backend/railway.json`, Volume di `/app/storage/uploads`, start `npm run start:railway`) + Service `frontend` (`frontend/railway.json`, start `npm run start`).
- **VPS Ubuntu**: MySQL 8 lokal + PM2 (`backend/ecosystem.config.cjs`) + Nginx (`/api/`, `/uploads/`, `/`) + Certbot SSL + Cron harian `scripts/backup-mysql.sh` (retensi 14 hari).
- **4 Akun Role Hasil Seed (`backend/prisma/seed.ts`)**:
  - `admin@smkmarhas.sch.id` (`SUPER_ADMIN`)
  - `humas@smkmarhas.sch.id` (`HUMAS_EDITOR`)
  - `bkk@smkmarhas.sch.id` (`BKK_OFFICER`)
  - `spmb@smkmarhas.sch.id` (`SPMB_PANITIA`)
