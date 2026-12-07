<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./public/images/brand-marhas-white.png" />
  <source media="(prefers-color-scheme: light)" srcset="./public/images/brand-marhas-dark.png" />
  <img src="./public/images/brand-marhas-dark.png" alt="SMK Marhas Margahayu - Frontend Workspace" width="400" />
</picture>

<h3>Frontend Web Portal &amp; Admin Workspace (Next.js 16 App Router)</h3>

<p>
  <a href="../README.md">Monorepo Root</a> &middot;
  <a href="../TECHNICAL_DOCUMENTATION.md">Panduan Coding</a> &middot;
  <a href="#daftar-route-halaman">Routes</a> &middot;
  <a href="#komponen-kunci--ui-architecture">Komponen Kunci</a> &middot;
  <a href="#arsitektur-state--integrasi-api">State &amp; API Client</a> &middot;
  <a href="#environment-variables">Environment</a> &middot;
  <a href="#build-performa--keamanan">Build &amp; Deploy</a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.4.6" />
  <img src="https://img.shields.io/badge/React-19.3.0-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19.3.0" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/shadcn%2Fui-new--york-111315?style=for-the-badge" alt="shadcn new-york" />
  <img src="https://img.shields.io/badge/Recharts-3.11.3-22b5bf?style=for-the-badge" alt="Recharts" />
  <img src="https://img.shields.io/badge/Lucide_Icons-1.80.0-F56565?style=for-the-badge" alt="Lucide Icons" />
</p>

</div>

---

Aplikasi antarmuka pengguna dan ruang kerja CMS admin **SMK Marhas Margahayu** yang dibangun di atas **Next.js `16.4.6` (App Router)**, **React `19.3.0`**, **TypeScript**, dan **Tailwind CSS `v4.3.3`**. Menggabungkan rendering **SSR + Cache Components** untuk halaman publik berkinerja tinggi dengan ruang kerja `/admin/*` bergaya editorial minimalis berdukungan tema terang & gelap.

---

## Struktur Direktori Frontend

```text
frontend/
|-- app/                         # Seluruh halaman Next.js App Router (Publik & /admin/*)
|   |-- globals.css              # Design tokens Tailwind v4, variable warna & tema grafik
|   |-- layout.tsx               # Root layout, font Bricolage Grotesque & Plus Jakarta Sans, SettingsProvider
|   |-- sitemap.ts               # Dynamic sitemap.xml berbasis /api/v1/public/sitemap-data
|   |-- robots.ts                # Kebijakan crawler SEO & disallow /admin/
|   `-- admin/                   # Ruang kerja terlindungi JWT (12 halaman termasuk /admin/panduan)
|-- components/
|   |-- admin/                   # AdminShell, AdminModal, AdminPrimitives, AdminSelect, MediaPickerModal, ImageUploadField, DocumentUploadField, VideoUploadField, RichContentEditor
|   |-- lightswind/              # seasonal-hover-cards.tsx, sliding-logo-marquee.tsx
|   |-- ui/                      # Primitif shadcn/ui (card.tsx, chart.tsx, skeleton.tsx, c-chart-21.tsx)
|   `-- *.tsx                    # Navbar, Footer, HeroSection, ManagementOrgTree, MediaEmbedPlayer, ReusableEmbedShowcase, EditorialSelect, BkkApplyForm, dll.
|-- lib/
|   |-- api.ts                   # API_BASE_URL, BACKEND_ORIGIN, ApiError, extractErrorDisplay, publicFetch, publicPost, resolveMediaUrl
|   |-- home-bundle.ts           # Deduplikasi & cache klien GET /public/home agar beranda mobile hanya menembak 1 request API
|   |-- server-api.ts            # SSR fetch berbasis INTERNAL_API_URL untuk metadata, page SSR & sitemap
|   |-- admin-context.tsx        # AdminProvider: accessToken, deduplikasi fetchDashboardStats, auto refresh, confirmAction, showErrorToast
|   |-- settings-context.tsx     # SettingsProvider: sinkronisasi identitas sekolah + penundaan hit analitik idle (requestIdleCallback)
|   |-- editorial-utils.ts       # Format tanggal/utilitas konten editorial tanpa em-dash
|   |-- admin-docs-data.ts       # Basis data konten & helper Markdown untuk halaman /admin/panduan
|   `-- utils.ts                 # cn() class merger untuk komponen shadcn/ui
|-- public/images/               # Aset statis WebP/PNG/SVG (logo dark/white, hero, foto staf, logo mitra)
|-- components.json              # Konfigurasi shadcn/ui (style: new-york, baseColor: slate, iconLibrary: lucide)
|-- .npmrc                       # legacy-peer-deps=true untuk instalasi bersih React 19
|-- next.config.ts               # cacheComponents, AVIF/WebP image rules, HTTP security headers
|-- vercel.json                  # Security headers & cache immutable /images/* bila deploy ke Vercel
`-- railway.json                 # Railpack build ("npm run build") & start ("npm run start")
```

---

## Daftar Route Halaman

### Halaman Publik (17 Route Utama + Dinamis)

| Route | Komponen Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | `app/page.tsx` | Beranda: Hero, sambutan Kepsek, highlight jurusan, pengumuman, prestasi, fasilitas, FAQ, testimoni, partner marquee. |
| `/visi-misi` | `app/visi-misi/page.tsx` | Profil visi, misi, dan tujuan pendidikan vokasi sekolah. |
| `/jurusan/pplg` | `app/jurusan/pplg/page.tsx` | Profil Program Keahlian Pengembangan Perangkat Lunak dan Gim + karya siswa dinamis. |
| `/jurusan/teknik-mesin` | `app/jurusan/teknik-mesin/page.tsx` | Profil Program Keahlian Teknik Pemesinan + karya siswa dinamis. |
| `/guru-staf` | `app/guru-staf/page.tsx` | Direktori tenaga pendidik & **Bagan Struktur Organisasi** (`ManagementOrgTree` dengan `Ctrl+Scroll` di PC & cubit 2 jari *pinch-to-zoom* di mobile). |
| `/guru-staf/[slug]` | `app/guru-staf/[slug]/page.tsx` | Profil lengkap biodata, pendidikan, keahlian, pengalaman, dan atasan/bawahan staf. |
| `/fasilitas` | `app/fasilitas/page.tsx` | Katalog ruang praktik & laboratorium terbagi `KAMPUS_1` dan `KAMPUS_2`. |
| `/ekstrakurikuler` | `app/ekstrakurikuler/page.tsx` | Informasi kegiatan ekstrakurikuler, jadwal, pembina, dan dokumentasi. |
| `/prestasi` & `/prestasi/[slug]` | `app/prestasi/page.tsx` | Daftar dan detail prestasi tingkat Kabupaten hingga Internasional beserta piagam PDF. |
| `/berita` & `/berita/[slug]` | `app/berita/page.tsx` | Daftar dan artikel berita lengkap + tracking `news_reads` & tombol berbagi. |
| `/pengumuman` & `/pengumuman/[slug]` | `app/pengumuman/page.tsx` | Papan pengumuman sekolah + poster gambar dan unduhan PDF lampiran resmi. |
| `/bursa-kerja` & `/bursa-kerja/[slug]` | `app/bursa-kerja/page.tsx` | Portal lowongan kerja & magang BKK, lamar online (`BkkApplyForm`), dan lacak kode lamaran. |
| `/galeri` | `app/galeri/page.tsx` | Galeri foto & video kegiatan sekolah berdasarkan kategori. |
| `/kontak` | `app/kontak/page.tsx` | Informasi sekretariat, peta kampus, kontak WhatsApp, dan formulir pesan publik. |

### Ruang Kerja Admin CMS (`/admin/*`, 12 Route)

| Urutan Sidebar | Route | Hak Akses Role | Cakupan Modul |
| :--- | :--- | :--- | :--- |
| 1. Ringkasan | `/admin` | Semua Role | KPI real-time, grafik kesiapan modul `c-chart-21`, shortcut tugas, aktivitas terbaru. |
| 2. Pengumuman | `/admin/pengumuman` | Semua Role | Publikasi pengumuman, kategori (`SPMB`, `BKK`, dll.), prioritas, pin, banner gambar, lampiran PDF. |
| 3. Prestasi Siswa | `/admin/prestasi` | `SUPER_ADMIN`, `HUMAS_EDITOR` | Prestasi lomba, tingkat kejuaraan, foto & file sertifikat PDF, flag unggulan. |
| 4. Berita Sekolah | `/admin/berita` | `SUPER_ADMIN`, `HUMAS_EDITOR` | Editor artikel (`RichContentEditor`), kategori berita, status `PUBLISHED`/`DRAFT`/`ARCHIVED`. |
| 5. Jurusan & Karya | `/admin/jurusan` | `SUPER_ADMIN`, `HUMAS_EDITOR` | Edit profil 2 jurusan (`PPLG`, `TEKNIK_MESIN`) & CRUD karya unggulan siswa. |
| 6. Bursa Kerja BKK | `/admin/bkk` | `SUPER_ADMIN`, `BKK_OFFICER` | CRUD lowongan kerja, pipeline status pelamar, **konfirmasi status kritis**, catatan internal, WA, CSV export. |
| 7. Profil & Sarana | `/admin/profil-sekolah` | `SUPER_ADMIN`, `HUMAS_EDITOR` | 4 tab: Guru & Hierarki Bagan (`orgTier`/`reportsToId`), Sarana (`KAMPUS_1`/`2`), Ekskul, Galeri Foto/Video. |
| 8. Pustaka Media | `/admin/pustaka` | Semua Role (Hapus: Super/Humas) | File manager bergaya Drive: filter folder/tipe, pratinjau, salin URL CDN, unggah auto-WebP/PDF, hapus aset. |
| 9. Interaksi & Mitra | `/admin/interaksi` | Semua Role | 4 tab: Kotak Masuk (`UNREAD`..`ARCHIVED`), Testimoni, Mitra Industri, dan FAQ. |
| 10. Pengaturan | `/admin/pengaturan` | Semua Role (Edit Operator: Super Admin) | 4 tab: Pengaturan Sekolah (`spmb_config`, `general_info`, dll.), Keamanan & Sesi Perangkat, Operator, Audit Log. |
| **11. Panduan & API** | **`/admin/panduan`** | **Semua Role** | **Sidebar paling bawah di bawah Pengaturan.** Dokumentasi 3-kolom interaktif: Panduan Portal, API Reference, Panduan Teknisi. |
| Login | `/admin/login` | Publik (Guest) | Autentikasi email + password dengan deteksi akun terkunci & sesi cookie. |

---

## Komponen Kunci & UI Architecture

| Komponen | Lokasi File | Detail Implementasi |
| :--- | :--- | :--- |
| **`Pattern` (`c-chart-21`)** | `components/ui/c-chart-21.tsx` | Grafik donat Recharts + pola SVG diagonal & titik untuk memvisualisasikan **Kesiapan Modul Sekolah** (`perhatian`, `publikasi`, `karier`, `profil`) secara real-time. Di-load via `next/dynamic` (`ssr: false`) + `Skeleton` fallback di `/admin`. |
| **`AdminSelect` & `EditorialSelect`** | `components/admin/AdminSelect.tsx`, `components/EditorialSelect.tsx` | Dropdown kustom modern berbasis `createPortal` ke `document.body` agar tidak terpotong `overflow-hidden`. Mendukung indikator tone warna, pencarian opsional (`searchable`), aksesibilitas keyboard, dan mode gelap/terang. |
| **`AdminShell` + `ToggleTheme` (`circle-spread`)** | `components/admin/AdminShell.tsx`, `components/lightswind/toggle-theme.tsx` | Sidebar adaptif dengan badge real-time (`unreadInquiries`, `newApplications`), switch tema terang/gelap beranimasi radial **Lightswind `circle-spread`** (View Transitions API), Command Palette (`Ctrl+K` / `Cmd+K`), modal **Konfirmasi Global** (`confirmDialog`), dan stack Toast Error dua lapis. |
| **`MediaPickerModal` & Upload Fields** | `components/admin/MediaPickerModal.tsx`, `ImageUploadField.tsx`, `DocumentUploadField.tsx` | Mengunggah foto langsung ke `/admin/media/upload` atau memilih aset yang sudah ada di **Pustaka Media** (`/admin/pustaka`) tanpa duplikasi file. |
| **`RichContentEditor` & `RichContentRenderer`** | `components/admin/RichContentEditor.tsx`, `components/RichContentRenderer.tsx` | Editor artikel yang menghasilkan markup HTML aman sesuai allowlist sanitasi backend `sanitizeRichHtml`. |
| **`ManagementOrgTree`** | `components/ManagementOrgTree.tsx` | Merender bagan struktur hierarki pimpinan & guru sekolah di `/guru-staf` berdasarkan relasi `orgTier` dan `reportsToId`. |

---

## Arsitektur State & Integrasi API

### `lib/api.ts` & `lib/server-api.ts`
- **Client API (`API_BASE_URL`)**: Menggunakan `NEXT_PUBLIC_API_URL` (default `http://localhost:4000/api/v1`).
- **SSR API (`INTERNAL_API_URL`)**: `lib/server-api.ts` membaca `INTERNAL_API_URL` terlebih dahulu sebelum fallback ke `NEXT_PUBLIC_API_URL`, sehingga Server Components dapat berkomunikasi lewat private network Railway (`.railway.internal`) atau loopback VPS tanpa keluar ke internet publik.
- **`resolveMediaUrl(url)`**: Otomatis menambahkan `BACKEND_ORIGIN` (`NEXT_PUBLIC_BACKEND_ORIGIN`) pada path relatif `/uploads/...`.
- **Dual-Audience Error Helper (`extractErrorDisplay`)**: Memparsing `ApiError` agar UI menampilkan `userMessage` yang jelas kepada pengguna, dan menyusun string `technicalDetail` (`errorCode | HTTP statusCode | requestId | technicalMessage`) untuk operator/developer di toast.

### `lib/admin-context.tsx`
- Menyimpan `accessToken` sementara di `sessionStorage` (`marhas_admin_at`) dan merefresh otomatis melalui `POST /auth/refresh` dengan `credentials: "include"` saat menerima HTTP `401` atau saat inisialisasi sesi.
- Menyediakan `confirmAction(options)` berbasis Promise sehingga setiap komponen admin dapat memblokir mutasi kritis hingga pengguna menekan konfirmasi pada modal resmi.

---

## Environment Variables

Salin template `frontend/.env.example` menjadi `frontend/.env.local` (lokal) atau set pada Railway Environment Variables:

| Variabel | Wajib | Contoh Lokal | Keterangan |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Ya | `http://localhost:4000/api/v1` | Endpoint base API backend yang diakses browser. Di-bake saat `next build`. |
| `NEXT_PUBLIC_BACKEND_ORIGIN` | Ya | `http://localhost:4000` | Origin server backend untuk menyusun URL gambar/PDF `/uploads/*`. Di-bake saat `next build`. |
| `NEXT_PUBLIC_SITE_URL` | Ya | `http://localhost:3000` | Domain kanonikal publik untuk `metadata`, OpenGraph, `robots.txt`, dan `sitemap.xml`. |
| `INTERNAL_API_URL` | Opsional | `http://localhost:4000/api/v1` | URL internal khusus SSR (`http://<backend>.railway.internal:<port>/api/v1` atau `http://127.0.0.1:4000/api/v1`). |

> **Penting untuk Railway:** Variabel berawalan `NEXT_PUBLIC_*` disuntikkan pada waktu **build (`next build`)**. Setelah mengubah variabel tersebut di dashboard Railway, lakukan **Redeploy** pada service `frontend`.

---

## Build, Performa & Keamanan

### Perintah Pengembangan & Produksi
```bash
cd frontend

# Install dependencies (otomatis memakai legacy-peer-deps=true dari .npmrc)
npm install

# Jalankan mode pengembangan (port 3000)
npm run dev

# Verifikasi kualitas kode & type safety
npm run lint
npx tsc --noEmit

# Build & jalankan server produksi (otomatis membaca env PORT di Railway)
npm run build
npm run start
```

### Konfigurasi Keamanan & Optimasi (`next.config.ts`)
- **`cacheComponents: true`** dan `compress: true` diaktifkan; `poweredByHeader: false` menyembunyikan header `X-Powered-By`.
- **Optimasi Gambar (`images`)**: Mendukung format modern `image/avif` & `image/webp` dengan `remotePatterns` terkonfigurasi untuk `/uploads/**` baik HTTP lokal maupun HTTPS produksi.
- **Security Headers Bawaan**: Setiap respons HTML menyertakan `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dan `Referrer-Policy: strict-origin-when-cross-origin`.
- **Lazy Loading & Skeleton**: Komponen grafik Recharts (`c-chart-21`), editor, dan data pustaka media memakai skeleton loading (`components/ui/skeleton.tsx`) agar tata letak stabil tanpa lag (*no layout shift*).

### Deployment Railway
Konfigurasi otomatis terdeteksi via `frontend/railway.json`:
- **Root Directory**: `frontend`
- **Builder**: `RAILPACK`
- **Build Command**: `npm run build`
- **Start Command**: `npm run start`
- **Healthcheck Path**: `/` (`timeout: 60s`)
- Lihat panduan lengkap di [`../RAILWAY_DEPLOYMENT.md`](../RAILWAY_DEPLOYMENT.md).
