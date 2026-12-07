<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./frontend/public/images/brand-marhas-white.png" />
  <source media="(prefers-color-scheme: light)" srcset="./frontend/public/images/brand-marhas-dark.png" />
  <img src="./frontend/public/images/brand-marhas-dark.png" alt="SMK Marhas Margahayu - Sekolah Pusat Keunggulan" width="440" />
</picture>

<h3>Portal Web Resmi, Sistem Bursa Kerja Khusus (BKK), SPMB &amp; CMS Sekolah Pusat Keunggulan</h3>

<p>
  <a href="#gambaran-sistem">Gambaran Umum</a> &middot;
  <a href="#panduan-pengguna-per-divisi">Panduan Sekolah</a> &middot;
  <a href="#arsitektur-sistem">Arsitektur</a> &middot;
  <a href="#instalasi--setup-lokal">Quick Start</a> &middot;
  <a href="#api--skema-database">API &amp; Database</a> &middot;
  <a href="#deployment-produksi-railway--vps">Deploy Railway &amp; VPS</a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.4.6" />
  <img src="https://img.shields.io/badge/React-19.3.0-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19.3.0" />
  <img src="https://img.shields.io/badge/NestJS-11.0-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS 11" />
  <img src="https://img.shields.io/badge/Prisma-6.6.0-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 6.6.0" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL 8.0" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" />
</p>

<p>
  <img src="https://img.shields.io/badge/Auth-Argon2id_%2B_JWT_HttpOnly-0f6e47?style=flat-square" alt="Auth Security" />
  <img src="https://img.shields.io/badge/Media-Magic_Byte_%2B_Sharp_WebP-166534?style=flat-square" alt="Media Pipeline" />
  <img src="https://img.shields.io/badge/RBAC-4_Role_Sekolah-f58d42?style=flat-square" alt="4 Role RBAC" />
  <img src="https://img.shields.io/badge/Railway-2_Services_%2B_Volume-0B0D0E?style=flat-square&logo=railway&logoColor=white" alt="Railway Ready" />
  <img src="https://img.shields.io/badge/Docs_Portal-%2Fadmin%2Fpanduan-0f6e47?style=flat-square" alt="Docs In Dashboard" />
</p>

</div>

---

Repositori monorepo resmi platform digital **SMK Marhas Margahayu** (Kabupaten Bandung, Jawa Barat). Sistem ini menyatukan website profil sekolah, pusat publikasi prestasi dan berita, direktori **Guru & Bagan Struktur Organisasi**, portal **Bursa Kerja Khusus (BKK)** dengan pelacakan lamaran publik dan pipeline rekrutmen, pusat informasi **SPMB**, serta ruang kerja administrasi terpadu yang dilengkapi **Pustaka Media bergaya Google Drive** dan halaman **Panduan & API Reference** interaktif di `/admin/panduan`.

## Navigasi Dokumentasi Monorepo

| Dokumen / Modul | Cakupan Pembahasan | Lokasi |
| :--- | :--- | :--- |
| **Root Monorepo** | Gambaran sistem, panduan operasional seluruh divisi sekolah, RBAC, instalasi cepat, skrip root, dan ringkasan deploy. | [`README.md`](./README.md) |
| **Dokumentasi Teknis & Coding** | Peta *"kalau mau ubah X edit file mana"*, resep coding Prisma/NestJS/Next.js, standar UI Admin, dan playbook darurat server. | [`TECHNICAL_DOCUMENTATION.md`](./TECHNICAL_DOCUMENTATION.md) |
| **Memori AI & Katalog Skema OpenAPI** | Konteks lengkap seluruh proyek agar AI tidak lupa, aturan wajib `AGENTS.md`, dan skema OpenAPI 3.1 / Swagger seluruh fitur & API. | [`docs/`](./docs/README.md) & [`AGENTS.md`](./AGENTS.md) |
| **Frontend Web & Admin** | Next.js `16.4.6` App Router, daftar seluruh route publik & `/admin/*`, arsitektur state/API, komponen UI/chart/portal dropdown, env vars, dan build. | [`frontend/README.md`](./frontend/README.md) |
| **Backend API & MySQL** | NestJS `11`, guard/filter/interceptor, Argon2id + cookie sesi, 24 model Prisma + 15 enum + 9 migrasi, validasi DTO, upload WebP/PDF/Video/MD, BKK Poster Showcase, dan Pustaka Embed reusable. | [`backend/README.md`](./backend/README.md) |
| **Deploy Railway** | Panduan langkah demi langkah deploy 2 service (`backend` + `frontend`) + MySQL + Railway Volume `/app/storage/uploads`. | [`RAILWAY_DEPLOYMENT.md`](./RAILWAY_DEPLOYMENT.md) |
| **Deploy VPS Produksi** | Setup Ubuntu VPS, user MySQL terbatas, Nginx reverse proxy (`/api/`, `/uploads/`, `/`), Certbot SSL, PM2, dan backup harian. | [`VPS_DEPLOYMENT.md`](./VPS_DEPLOYMENT.md) |
| **Panduan Interaktif Dashboard** | Dokumentasi & API Reference 3-kolom langsung di sidebar Admin paling bawah (di bawah menu **Pengaturan**). | [`/admin/panduan`](./frontend/app/admin/panduan/page.tsx) |

---

## Gambaran Sistem

```text
Company_Profile_Marhas/
|-- frontend/                    # Next.js 16.4.6 (App Router, React 19.3, Tailwind v4, shadcn/ui)
|   |-- app/                     # 17 route publik + 12 route ruang kerja /admin/*
|   |-- components/              # Komponen publik, AdminShell, AdminSelect, c-chart-21, UploadFields
|   |-- lib/                     # api.ts, home-bundle.ts, admin-context.tsx, settings-context.tsx, admin-docs-data.ts
|   |-- public/images/           # Brand logo adaptif, hero banner, foto guru, SVG mitra industri
|   |-- next.config.ts           # cacheComponents, AVIF/WebP image optimization, Security Headers
|   |-- railway.json             # Railpack deploy config (healthcheck "/")
|   `-- README.md                # Dokumentasi teknis Frontend lengkap
|-- backend/                     # NestJS 11 REST API + Prisma 6.6 + MySQL 8.0 + Sharp Media Engine
|   |-- prisma/                  # schema.prisma (24 model, 15 enum), 9 migrasi, seed.ts
|   |-- src/
|   |   |-- common/              # Guards, AllExceptionsFilter, ResponseInterceptor, Audit, Cache, Sanitizer
|   |   |-- config/              # env.validation.ts (gagal cepat jika secret/DB tidak valid)
|   |   `-- modules/             # health, auth, admin (16 sub-modul), public, media
|   |-- storage/uploads/         # Penyimpanan lokal / mount point Railway Volume (YYYY/MM/)
|   |-- ecosystem.config.cjs     # Konfigurasi PM2 produksi VPS
|   |-- railway.json             # Railpack deploy config (healthcheck "/api/v1/health")
|   `-- README.md                # Dokumentasi teknis Backend & API Reference lengkap
|-- scripts/
|   `-- backup-mysql.sh          # Dump MySQL terkompresi + arsip uploads/ (retensi 14 hari)
|-- package.json                 # Monorepo runner (concurrently + cross-env)
|-- RAILWAY_DEPLOYMENT.md        # Panduan lengkap deploy ke Railway
`-- VPS_DEPLOYMENT.md            # Panduan lengkap deploy ke VPS Ubuntu + Nginx + PM2
```

---

## Arsitektur Sistem

```mermaid
flowchart LR
  U[Pengunjung / Siswa / Industri] --> FE[Next.js 16 Frontend :3000]
  A[Admin Sekolah /admin/*] --> FE
  FE -->|SSR & Client JSON /api/v1/*| BE[NestJS 11 API :4000]
  FE -->|Gambar Statis /uploads/*| BE
  BE --> PIPELINE[Throttler + JwtAuth + RolesGuard + ValidationPipe]
  PIPELINE --> CACHE[AppCacheService 60s In-Memory]
  PIPELINE --> MEDIA[MediaService: Magic Byte + Sharp WebP 1920px]
  PIPELINE --> DB[(MySQL 8.0 - 21 Model Prisma)]
  MEDIA --> VOL[(Volume /app/storage/uploads)]
```

---

## Fitur Utama Website & Ruang Kerja Admin

### 1. Portal Publik Sekolah (`frontend/app/*`)
| Fitur | Route | Deskripsi Singkat |
| :--- | :--- | :--- |
| **Beranda Sekolah** | `/` | Hero SMK Pusat Keunggulan, sambutan Kepala Sekolah, highlight jurusan, pengumuman terbaru, prestasi, fasilitas, FAQ, testimoni, dan marquee mitra industri. |
| **Visi, Misi & Profil** | `/visi-misi` | Landasan visi, misi, nilai kejuruan, dan profil resmi institusi. |
| **Program Keahlian** | `/jurusan/pplg`, `/jurusan/teknik-mesin` | Kurikulum keahlian **PPLG** & **Teknik Pemesinan**, kaprog, kuota, kompetensi, prospek karier, alat/teknologi, dan galeri karya siswa. |
| **Direktori Guru & Bagan** | `/guru-staf`, `/guru-staf/[slug]` | Direktori tenaga pendidik lengkap dengan **Bagan Struktur Organisasi Interaktif** (`Ctrl + Scroll` di desktop & cubit 2 jari *pinch-to-zoom* di mobile) berbasis `orgTier` & `reportsToId` plus halaman profil detail. |
| **Sarana & Kampus** | `/fasilitas` | Eksplorasi bengkel, lab komputer, dan fasilitas pendukung terbagi atas `KAMPUS_1` & `KAMPUS_2`. |
| **Ekstrakurikuler & Galeri** | `/ekstrakurikuler`, `/galeri` | Daftar kegiatan siswa aktif, jadwal latihan, pembina, serta galeri foto dan video sekolah. |
| **Prestasi Siswa** | `/prestasi`, `/prestasi/[slug]` | Etalase kejuaraan Kabupaten hingga Internasional lengkap dengan dokumen piagam PDF. |
| **Berita & Pengumuman** | `/berita`, `/berita/[slug]`, `/pengumuman`, `/pengumuman/[slug]` | Portal berita dengan penghitung bacaan (`viewsCount`), banner pengumuman, pin prioritas, tanggal kedaluwarsa, dan lampiran PDF resmi. |
| **Bursa Kerja Khusus (BKK)** | `/bursa-kerja`, `/bursa-kerja/[slug]` | Daftar lowongan kerja/PKL (`SEMUA`, `PPLG`, `TEKNIK_MESIN`), formulir lamar online ber-honeypot, unggah CV PDF (maks 3 MB di publik), serta **Lacak Status Lamaran** via `trackingCode`. |
| **Kontak & Pencarian Global** | `/kontak` + Search Modal | Formulir kotak masuk publik dengan anti-spam honeypot, info kontak/maps kampus, serta pencarian lintas modul & `sitemap.xml`. |

### 2. Ruang Kerja Admin (`/admin/*`)
- **Dashboard Real-Time Cepat & Grafik Kesiapan Modul (`/admin`)**: KPI langsung dari query skalar tunggal MySQL (`/admin/dashboard/stats` ber-cache `15s` yang otomatis di-invalidasi setiap mutasi tulis), deduplikasi request di `AdminProvider` + prefetch bundel `/admin` saat login, grafik donat berpola **Kesiapan Modul Sekolah** (`c-chart-21`), analitik harian, lamaran BKK terbaru, pesan masuk terbaru, dan audit log.
- **Pustaka Media Bergaya Google Drive (`/admin/pustaka`)**: File manager terpusat dengan pencarian cepat, filter folder dan tipe (`image` / `pdf`), pratinjau penuh, salin URL CDN, unggah baru, dan konfirmasi hapus. Tersambung ke `MediaPickerModal` pada setiap form editor.
- **Dropdown Portal Modern (`AdminSelect`) & Proteksi Konfirmasi Aksi Admin**: Dropdown berbasis `createPortal` agar tidak terpotong tabel/card, serta integrasi dialog konfirmasi global (`confirmAction`) pada **Logout sesi**, perubahan seluruh status pelamar BKK, penyimpanan pengaturan live sekolah, pembaruan kurikulum jurusan, ganti kata sandi, pin/arsip pengumuman & berita, penghapusan data, hingga proteksi klik luar pada formulir yang belum disimpan (`AdminModal` `confirmClose`).
- **Pesan Error Dua Lapisan (`AllExceptionsFilter` + `extractErrorDisplay`)**: Pengguna melihat kalimat bahasa Indonesia yang sopan (`userMessage`), sementara admin/teknisi melihat detail teknis terstruktur (`errorCode | HTTP Status | requestId | technicalMessage`) langsung pada toast error.
- **Pintasan Produktivitas (`AdminShell`)**: Tekan `Ctrl+K` / `Cmd+K` untuk membuka Command Palette perpindahan modul cepat, atau `Esc` untuk menutup modal/konfirmasi.
- **Panduan & API Reference Terpadu (`/admin/panduan`)**: Ditempatkan di sidebar paling bawah (di bawah **Pengaturan**) dengan tata letak 3 kolom (Sidebar navigasi, Konten + tombol **Salin Halaman `.md`** & **Salin Kode**, dan Panel *Di halaman ini*).

---

## Panduan Pengguna per Divisi

<details open>
<summary><strong>1. Divisi Humas &amp; Redaksi (HUMAS_EDITOR)</strong></summary>

1. Masuk ke `/admin/login` lalu cek ringkasan artikel dan tindak lanjut di `/admin`.
2. **Berita Sekolah (`/admin/berita`)**: Tulis artikel lengkap melalui `RichContentEditor`, pilih atau unggah sampul `16:9` via `ImageUploadField` / Pustaka Media, tentukan kategori (`Prestasi`, `Teknologi & PPLG`, `Otomotif & Mesin`, `Kegiatan`, `Karier & BKK`), atur `PUBLISHED`/`DRAFT`/`ARCHIVED`.
3. **Pengumuman (`/admin/pengumuman`)**: Unggah poster/banner pengumuman (`imageUrl`), lampirkan surat edaran PDF resmi lewat `DocumentUploadField`, atur prioritas (`NORMAL`, `IMPORTANT`, `URGENT`), aktifkan `isPinned` untuk ditempel di posisi teratas, serta atur `expiresAt` jika pengumuman berbatas waktu.
4. **Prestasi (`/admin/prestasi`)**: Lengkapi peringkat, tingkat (`KABUPATEN` sampai `INTERNASIONAL`), tahun, nama peserta, jurusan terkait, foto dokumentasi, dan sertifikat/piagam PDF.
5. **Profil, Guru & Struktur Organisasi (`/admin/profil-sekolah`)**: Pada tab Guru & Staf, atur `orgTier` (level hierarki) dan `reportsToId` (atasan langsung) agar halaman publik `/guru-staf` merender bagan organisasi secara otomatis. Kelola pula tab Sarana (`KAMPUS_1` / `KAMPUS_2`), Ekstrakurikuler, dan Galeri Foto/Video.
6. **Jurusan & Karya (`/admin/jurusan`)**: Perbarui kompetensi keahlian, prospek karier, perangkat ajar, dan showcase karya siswa PPLG/Teknik Pemesinan.

</details>

<details>
<summary><strong>2. Koordinator Bursa Kerja Khusus (BKK_OFFICER)</strong></summary>

1. Buka `/admin/bkk` untuk mengelola **Lowongan Kerja** (`FULL_TIME` / `MAGANG_PKL`) dan **Pelamar Masuk**.
2. Tandai lowongan prioritas dengan `isUrgent`, sambungkan dengan `partnerId` dari daftar mitra industri, dan atur tenggat pendaftaran (`deadline` & `deadlineLabel`).
3. Pada daftar **Pelamar**, filter berdasarkan status pipeline (`NEW` -> `REVIEWING` -> `INTERVIEW` -> `ACCEPTED` -> `REJECTED`).
4. Saat memilih status penting seperti `ACCEPTED` atau `REJECTED` lewat `AdminSelect`, sistem menampilkan **Modal Konfirmasi** terlebih dahulu sebelum menyimpan perubahan.
5. Gunakan tombol **Catatan** untuk menyimpan memo wawancara internal (`adminNotes`), tombol **WA** untuk langsung menghubungi kandidat via WhatsApp, atau tombol **Unduh CSV** untuk rekap laporan BKK.

</details>

<details>
<summary><strong>3. Panitia SPMB (SPMB_PANITIA)</strong></summary>

1. Publikasikan seluruh pengumuman jadwal PPDB/SPMB pada menu `/admin/pengumuman` dengan kategori `SPMB` dan prioritas `IMPORTANT` atau `URGENT`.
2. Buka `/admin/pengaturan` untuk memperbarui grup **`spmb_config`**: Tahun Ajaran Aktif (`academicYear`), Label Gelombang (`waveLabel`), URL Portal Eksternal (`portalUrl`), Teks Tombol CTA (`ctaLabel`), dan status buka/tutup pendaftaran (`isOpen`).
3. Pantau pertanyaan calon orang tua siswa melalui `/admin/interaksi` (Kotak Masuk & FAQ) dan kelola `/admin/pustaka` untuk brosur PDF resmi SPMB.

</details>

<details>
<summary><strong>4. Super Admin &amp; Teknisi Sistem (SUPER_ADMIN / DevOps)</strong></summary>

1. **Super Admin (`/admin/pengaturan`)**:
   - Kelola identitas sekolah (`general_info`), kontak/alamat/media sosial (`contact_info`), statistik beranda (`hero_stats`, `home_stats`), dan konfigurasi SPMB.
   - Tambah, aktifkan/nonaktifkan, atau hapus akun operator (`Akun Operator`).
   - Pantau perangkat yang sedang login dan cabut sesi mencurigakan pada tab **Keamanan & Sesi** (`DELETE /auth/sessions/:id`), serta periksa histori seluruh mutasi pada **Audit Log**.
2. **Teknisi & DevOps**:
   - Gunakan `GET /api/v1/health` untuk memverifikasi status server API dan koneksi MySQL (`SELECT 1`).
   - Ikuti referensi lengkap schema database, validasi `.env`, backup harian `scripts/backup-mysql.sh`, dan prosedur deploy Railway/VPS di `backend/README.md` dan tab **Panduan Teknisi** pada `/admin/panduan`.

</details>

---

## Hak Akses Role (RBAC)

| Role | Deskripsi Tugas | Akses Menu Admin & Endpoint |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | Administrator penuh sekolah & IT | Semua 12 menu Admin, manajemen Operator, Settings, Audit Log, Hapus permanen |
| `HUMAS_EDITOR` | Redaksi, Humas, Kurikulum & Profil | Ringkasan, Pengumuman, Prestasi, Berita, Jurusan & Karya, Profil & Sarana, Pustaka Media (termasuk hapus aset), Interaksi & Mitra (Testimoni/FAQ) |
| `BKK_OFFICER` | Pengelola Bursa Kerja & Hubungan Industri | Ringkasan, Pengumuman, Bursa Kerja BKK (Lowongan + Pelamar), Pustaka Media (unggah & pakai ulang), Interaksi & Mitra |
| `SPMB_PANITIA` | Panitia Penerimaan Murid Baru | Ringkasan, Pengumuman, Pustaka Media, Interaksi & Mitra, Pengaturan (`spmb_config` & identitas) |

---

## Instalasi & Setup Lokal

### Prasyarat Lingkungan
- **Node.js** `20 LTS` atau lebih baru + **npm** `10+`
- **MySQL** `8.0+` aktif secara lokal (`127.0.0.1:3306`)

### Langkah Setup (5 Menit Siap Pakai)

**1. Install dependensi root, backend, dan frontend**
```bash
git clone https://github.com/arieffajarprovinsi-ops/smkmarhas.git
cd smkmarhas

npm install
npm install --prefix backend
npm install --prefix frontend
```
> **Catatan:** Folder `frontend/` sudah menyertakan `.npmrc` berisi `legacy-peer-deps=true` untuk kompatibilitas paket React 19 + Lightswind/Recharts.

**2. Konfigurasi environment backend & frontend**
```bash
# Salin template environment (Linux/macOS; di Windows gunakan Copy-Item)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```
Pastikan pada `backend/.env`:
- `DATABASE_URL` mengarah ke database MySQL lokal Anda (`mysql://user:pass@127.0.0.1:3306/smk_marhas_db`).
- `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET` masing-masing minimal **32 karakter** dan **berbeda satu sama lain** (validasi `backend/src/config/env.validation.ts` akan menolak startup jika sama atau kurang dari 32 karakter).

**3. Jalankan migrasi Prisma & seed data awal sekolah**
```bash
cd backend
npx prisma migrate deploy
npx prisma db seed
cd ..
```

**4. Jalankan kedua server (Development atau Production lokal)**
```bash
# Mode Development (Frontend Next.js :3000 + Backend NestJS watch :4000)
npm run dev

# Atau jalankan build penuh lalu start produksi lokal:
npm run build
npm run start:prod
```

<details>
<summary><strong>Daftar Akun Bawaan Hasil Seed (backend/prisma/seed.ts)</strong></summary>

| Email | Role | Password Default / Env |
| :--- | :--- | :--- |
| `admin@smkmarhas.sch.id` | `SUPER_ADMIN` | `INITIAL_ADMIN_PASSWORD` di `.env` (default dev: `MarhasUnggul#2027!`) |
| `humas@smkmarhas.sch.id` | `HUMAS_EDITOR` | `MarhasHumas#2027!` |
| `bkk@smkmarhas.sch.id` | `BKK_OFFICER` | `MarhasBkk#2027!` |
| `spmb@smkmarhas.sch.id` | `SPMB_PANITIA` | `MarhasSpmb#2027!` |

*Segera ubah password seluruh akun bawaan di menu `/admin/pengaturan` sebelum aplikasi dipublikasikan ke internet!*

</details>

---

## Skrip Monorepo (`package.json`)

| Perintah | Deskripsi Eksekusi |
| :--- | :--- |
| `npm run dev` | Menjalankan backend (watch `:4000`) dan frontend (dev `:3000`) secara paralel dengan `concurrently`. |
| `npm run dev:backend` | Menjalankan hanya backend NestJS mode watch. |
| `npm run dev:frontend` | Menjalankan hanya frontend Next.js mode development. |
| `npm run build` | Membuild backend (`prisma generate && nest build`) lalu frontend (`next build`). |
| `npm run start` | Menjalankan backend production (`PORT=4000`) + frontend (`start`) berbarengan. |
| `npm run start:prod` | Sama dengan `start`, dengan `cross-env NODE_ENV=production PORT=4000` untuk backend. |
| `npm run lint` | Menjalankan ESLint di workspace `backend` dan `frontend`. |

---

## API & Skema Database

- **Base URL Lokal:** `http://localhost:4000/api/v1`
- **Healthcheck:** `GET /api/v1/health` -> mengecek `SELECT 1` pada MySQL dan mengembalikan status `healthy`.
- **Database MySQL:** Menggunakan **21 Model Prisma**, **13 Enum**, dan **7 Migrasi terverifikasi** (`backend/prisma/migrations/`), termasuk migrasi `20261206142000_performance_indexes` untuk mempercepat query beranda, BKK, audit log, dan Pustaka Media.
- **Dokumentasi lengkap seluruh endpoint publik, Auth, Admin CRUD, aturan DTO, dan skema tabel:** Lihat [`backend/README.md`](./backend/README.md) atau buka `/admin/panduan` tab **API Reference**.

---

## Keamanan & Ketahanan Sistem

1. **Hashing Argon2id**: Password admin dan hash token refresh di-hash menggunakan `argon2id` (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`).
2. **Account Lockout Brute-Force**: Gagal masuk **5 kali berturut-turut** mengunci akun selama **15 menit** dan mencatat kejadian `AUTH_LOGIN_FAILED` ke `AuditLog`.
3. **Refresh Token Cookie HttpOnly + Session Tracking**: Cookie `marhas_rt` menggunakan `httpOnly: true`, `secure: true`, dan `sameSite: 'none'` di produksi (`NODE_ENV=production`) agar autentikasi tetap berjalan mulus meskipun domain frontend & backend berbeda di Railway.
4. **Rate Limiting & Anti-Spam**: Pembatas global `120 req / 60 detik`, pembatas ketat pada `/auth/login` (`8/60s`), `/auth/refresh` (`20/60s`), formulir lamaran BKK (`6/60s`), pesan kontak (`6/60s`), lacak lamaran (`15/60s`), pencarian (`30/60s`), dan analitik (`45/60s`), plus field honeypot `website` pada form publik.
5. **Upload Biner Aman (`MediaService`)**: Pemeriksaan *magic bytes* (`JPG`, `PNG`, `WebP`, `PDF`), batas ukuran gambar `5 MB` dan PDF `10 MB`, serta konversi otomatis seluruh foto ke WebP lebar maks `1920px` kualitas `84` melalui `sharp`.
6. **Sanitasi HTML & Strict ValidationPipe**: Semua payload DTO melewati `whitelist: true` dan `forbidNonWhitelisted: true`; konten kaya dari editor disaring melalui allowlist HTML `sanitizeRichHtml`.

---

## Deployment Produksi (Railway & VPS)

| Target Platform | Arsitektur Deployment | Panduan Lengkap |
| :--- | :--- | :--- |
| **Railway (Cloud PaaS)** | **1 MySQL Service** + **Backend Service** (`Root Directory: backend`, Railway Volume di `/app/storage/uploads`) + **Frontend Service** (`Root Directory: frontend`), menggunakan Railpack via `backend/railway.json` & `frontend/railway.json`. | [`RAILWAY_DEPLOYMENT.md`](./RAILWAY_DEPLOYMENT.md) |
| **VPS Ubuntu 22.04/24.04** | **MySQL 8.0 Lokal** + **PM2 (`ecosystem.config.cjs`)** + **Nginx Reverse Proxy** (`/api/`, `/uploads/`, `/`) + **Certbot HTTPS** + **Cron Backup Harian** (`scripts/backup-mysql.sh`). | [`VPS_DEPLOYMENT.md`](./VPS_DEPLOYMENT.md) |

---

<div align="center">
  <p>Dikembangkan untuk <strong>SMK Marhas Margahayu</strong> (NPSN <code>20227948</code>) &middot; Kabupaten Bandung, Jawa Barat</p>
</div>
