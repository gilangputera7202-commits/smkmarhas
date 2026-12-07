# Panduan Deploy Lengkap ke Railway (Frontend + Backend + MySQL)

<div align="center">
  <img src="frontend/public/images/logo-marhas.png" alt="Logo SMK Marhas Margahayu" width="84" />
  <br />
  <strong>Deployment Guide - SMK Marhas Margahayu Web Platform</strong>
  <br />
  <img src="https://img.shields.io/badge/Railway-Railpack-0B0D0E?style=flat-square&logo=railway" alt="Railway" />
  <img src="https://img.shields.io/badge/Backend-NestJS_11_%2B_Prisma_6-E0234E?style=flat-square&logo=nestjs" alt="NestJS" />
  <img src="https://img.shields.io/badge/Frontend-Next.js_16.2-000000?style=flat-square&logo=nextdotjs" alt="Next.js" />
  <img src="https://img.shields.io/badge/Database-MySQL_8.4-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL" />
</div>

Panduan ini berisi langkah lengkap untuk mendeploy monorepo **SMK Marhas Margahayu** ke **Railway** dalam **1 Project** yang terdiri dari **3 komponen**:

1. **MySQL Database** (Managed MySQL dari Railway)
2. **Backend Service** (`Root Directory`: `backend`, menggunakan `backend/railway.json` + Railway Volume)
3. **Frontend Service** (`Root Directory`: `frontend`, menggunakan `frontend/railway.json`)

> **Penting:** Semua contoh dan konfigurasi di bawah mengikuti validasi runtime `backend/src/config/env.validation.ts` dan `frontend/next.config.ts`. Pastikan tidak ada file `.env` atau `.env.local` yang ikut ter-commit ke Git.

---

## Ringkasan Arsitektur & Konfigurasi Repo

| Komponen | Root Directory | Builder | Build Command | Start Command | Healthcheck |
| --- | --- | --- | --- | --- | --- |
| **MySQL** | - | Railway Plugin | - | Managed | Internal TCP `:3306` |
| **Backend** | `backend` | `RAILPACK` (`backend/railway.json`) | `npm run build` (`prisma generate && nest build`) | `npm run start:railway` (`prisma migrate deploy && node dist/main`) | `/api/v1/health` (timeout `60s`) |
| **Frontend** | `frontend` | `RAILPACK` (`frontend/railway.json`) | `npm run build` (`next build`) | `npm run start` (`next start`) | `/` (timeout `60s`) |

Catatan penting:
- `frontend/.npmrc` sudah berisi `legacy-peer-deps=true` sehingga install dependency di Railpack berjalan mulus.
- `backend/package.json` menjalankan **8 migrasi Prisma** secara otomatis setiap startup lewat `npm run start:railway`.

---

## Checklist Pra-Deploy

Sebelum membuka dashboard Railway, pastikan hal berikut sudah siap di repositori lokal:

1. **Verifikasi Build & TypeScript Lokal:**
   - Backend: `cd backend && npm run build` sukses tanpa error.
   - Frontend: `cd frontend && npm run lint && npx tsc --noEmit && npm run build` sukses tanpa error.
2. **Siapkan 2 Secret JWT Unik (Wajib Berbeda & >= 32 Karakter):**
   Jalankan perintah berikut di terminal (Linux/macOS/Git Bash) atau Node.js untuk menghasilkan 2 string 64 karakter hex acak:
   ```bash
   node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(32).toString('hex')); console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   ```
   Atau dengan OpenSSL:
   ```bash
   openssl rand -hex 32
   openssl rand -hex 32
   ```
   > **Aturan Validasi (`env.validation.ts`):** Panjang masing-masing minimal 32 karakter dan nilai `JWT_ACCESS_SECRET` **tidak boleh sama** dengan `JWT_REFRESH_SECRET`.
3. **Push ke GitHub Branch Utama:**
   Pastikan seluruh perubahan terbaru sudah di-commit dan di-push ke `main`.

---

## Langkah 1 - Buat Project Railway & Service MySQL

1. Masuk ke [Railway Dashboard](https://railway.app), klik **New Project** -> **Deploy from GitHub repo** (atau buat Empty Project lalu hubungkan repo via Railway CLI).
2. Di dalam kanvas project, klik **+ Create** -> **Database** -> **Add MySQL**.
3. Tunggu hingga status MySQL menjadi **Online**. Service MySQL otomatis mengekspor variabel `MYSQL_URL` yang dapat direferensikan oleh backend sebagai `${{MySQL.MYSQL_URL}}`.

---

## Langkah 2 - Deploy Service Backend (`backend`)

1. Klik **+ Create** -> **GitHub Repo** (pilih repositori yang sama dengan Langkah 1).
2. Buka tab **Settings** pada service baru tersebut, ubah nama service menjadi `backend`, lalu atur:
   - **Root Directory**: `backend`
   - **Watch Paths**: `/backend/**` (opsional, agar perubahan khusus frontend tidak memicu rebuild backend)
3. Konfigurasi di `backend/railway.json` otomatis terdeteksi:
   - **Builder**: `RAILPACK`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start:railway`
   - **Healthcheck Path**: `/api/v1/health`
4. **Pasang Railway Volume (Wajib agar Upload & Dokumen `.md` Persisten):**
   - Buka tab **Settings** -> **Volumes** -> **Add Volume** (atau klik kanan service -> **Attach Volume**).
   - Isi **Mount Path**:
     ```text
     /app/storage/uploads
     ```
   - Volume ini menyimpan gambar WebP otomatis, foto fasilitas/berita/ekstrakurikuler, berkas PDF pengumuman, CV pelamar BKK, serta file dokumentasi `.md` dari `/admin/panduan`. Tanpa volume, seluruh berkas unggahan akan hilang setiap redeploy.
5. **Generate Public Domain** sementara di **Settings -> Networking -> Generate Domain** (misal: `marhas-backend-production.up.railway.app`).
6. Buka tab **Variables**, tambahkan semua variabel berikut:

```env
NODE_ENV=production
API_PREFIX=api/v1
DATABASE_URL=${{MySQL.MYSQL_URL}}

# Ganti dengan hasil generate 64-char hex acak yang BERBEDA
JWT_ACCESS_SECRET=<ISI_64_KARAKTER_HEX_ACAK_1>
JWT_REFRESH_SECRET=<ISI_64_KARAKTER_HEX_ACAK_2>
JWT_ACCESS_EXPIRES_IN=20m
JWT_REFRESH_EXPIRES_DAYS=7

# Isi dengan domain frontend setelah Langkah 3, pisahkan koma jika lebih dari satu (tanpa spasi)
CORS_ORIGINS=https://<frontend-domain>.up.railway.app

# Wajib sama persis dengan Mount Path Railway Volume
UPLOAD_DIR=/app/storage/uploads
MAX_IMAGE_SIZE_MB=5
MAX_DOC_SIZE_MB=10

# Domain publik backend (tanpa trailing slash)
PUBLIC_BACKEND_URL=https://<backend-domain>.up.railway.app

# Kredensial Super Admin awal untuk prisma db seed
INITIAL_ADMIN_EMAIL=admin@smkmarhas.sch.id
INITIAL_ADMIN_PASSWORD=<GantiDenganPasswordKuatProduksi#2027!>
INITIAL_ADMIN_NAME=Super Admin SMK Marhas
```

7. Trigger **Deploy** dan pantau **Deploy Logs** sampai muncul log:
   - `All migrations have been successfully applied.`
   - `MySQL 8.0 Prisma connection pool berhasil terhubung.`
   - `SMK Marhas Backend API berjalan aman di ...`

### Langkah 2B - Jalankan Seed Database Pertama Kali (Sekali Saja)

Setelah migrasi sukses dan backend pertama kali online, isi data awal sekolah (program keahlian, ekstrakurikuler, fasilitas, guru, lowongan BKK, panduan, serta 4 akun role admin) dengan Railway CLI dari komputer lokal:

```bash
npm i -g @railway/cli
railway login
railway link
railway run --service backend npx prisma db seed
```

Akun default yang terbentuk oleh `backend/prisma/seed.ts` (segera ubah password setelah login produksi):

| Email | Role | Password Default Seed |
| --- | --- | --- |
| `admin@smkmarhas.sch.id` | `SUPER_ADMIN` | Mengikuti `INITIAL_ADMIN_PASSWORD` (atau `MarhasUnggul#2027!`) |
| `humas@smkmarhas.sch.id` | `HUMAS_EDITOR` | `MarhasHumas#2027!` |
| `bkk@smkmarhas.sch.id` | `BKK_OFFICER` | `MarhasBkk#2027!` |
| `spmb@smkmarhas.sch.id` | `SPMB_PANITIA` | `MarhasSpmb#2027!` |

> **Peringatan Produksi:** Jangan pernah menjalankan `prisma migrate reset` atau `prisma db push --accept-data-loss` pada database produksi Railway karena akan menghapus seluruh data CMS dan pelamar BKK.

---

## Langkah 3 - Deploy Service Frontend (`frontend`)

1. Klik **+ Create** -> **GitHub Repo** (repositori yang sama).
2. Buka **Settings**, ubah nama service menjadi `frontend`, lalu atur:
   - **Root Directory**: `frontend`
   - **Watch Paths**: `/frontend/**` (opsional)
3. Konfigurasi di `frontend/railway.json` otomatis terbaca:
   - **Builder**: `RAILPACK`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start`
   - **Healthcheck Path**: `/`
4. Buka **Settings -> Networking -> Generate Domain** untuk mendapatkan domain frontend (misal: `marhas-web-production.up.railway.app`).
5. Buka tab **Variables** di service `frontend`, lalu isi:

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://<backend-domain>.up.railway.app/api/v1
NEXT_PUBLIC_BACKEND_ORIGIN=https://<backend-domain>.up.railway.app
NEXT_PUBLIC_SITE_URL=https://<frontend-domain>.up.railway.app

# Opsional: percepat SSR / Server Component memakai jaringan internal Railway
# Pastikan port internal sesuai port runtime backend (umumnya 8080 jika PORT tidak diset manual)
# INTERNAL_API_URL=http://backend.railway.internal:8080/api/v1
```

6. **Penting (Sinkronisasi CORS & Rebuild):**
   - Kembali ke service `backend` -> **Variables**, perbarui `CORS_ORIGINS` agar berisi domain frontend yang baru dibuat (`https://<frontend-domain>.up.railway.app`).
   - Karena variabel `NEXT_PUBLIC_*` di-embed ke bundle client saat `next build`, setiap kali Anda mengubah URL backend/frontend, lakukan **Redeploy** pada service `frontend`.

---

## Langkah 4 - Custom Domain Sekolah (Opsional)

Jika ingin memakai domain resmi sekolah seperti `smkmarhas.sch.id` dan `api.smkmarhas.sch.id`:

1. Pada service `frontend`: **Settings -> Networking -> Custom Domain** -> masukkan `smkmarhas.sch.id` dan `www.smkmarhas.sch.id`, lalu arahkan record CNAME/ALIAS di DNS provider sesuai petunjuk Railway.
2. Pada service `backend`: **Settings -> Networking -> Custom Domain** -> masukkan `api.smkmarhas.sch.id`.
3. Perbarui Environment Variables di **backend**:
   ```env
   CORS_ORIGINS=https://smkmarhas.sch.id,https://www.smkmarhas.sch.id
   PUBLIC_BACKEND_URL=https://api.smkmarhas.sch.id
   ```
4. Perbarui Environment Variables di **frontend** lalu **Redeploy** agar ter-bake ke Next.js:
   ```env
   NEXT_PUBLIC_API_URL=https://api.smkmarhas.sch.id/api/v1
   NEXT_PUBLIC_BACKEND_ORIGIN=https://api.smkmarhas.sch.id
   NEXT_PUBLIC_SITE_URL=https://smkmarhas.sch.id
   ```

---

## Verifikasi Pasca-Deploy (Checklist Wajib)

Setelah kedua service berstatus **Success / Active**:

1. **Cek Kesehatan Backend & Koneksi MySQL:**
   Buka `https://<backend-domain>.up.railway.app/api/v1/health` -> pastikan HTTP `200` dengan `database: "mysql-connected"`.
2. **Cek Live OpenAPI 3.1 Specification:**
   Buka `https://<backend-domain>.up.railway.app/api/v1/docs/openapi.json` -> pastikan JSON skema API muncul lengkap.
3. **Cek Halaman Publik Frontend:**
   Buka `/`, `/program`, `/ekstrakurikuler`, `/fasilitas`, `/berita`, `/bursa-kerja`, dan `/kontak` -> pastikan gambar, agenda, dan program ter-load tanpa error konsol/CORS.
4. **Cek Login Admin, Theme Toggle, & Upload Media:**
   - Masuk ke `https://<frontend-domain>.up.railway.app/admin/login` menggunakan akun `SUPERADMIN`.
   - Uji navigasi `/admin/panduan` (API Schema Inspector + Upload `.md`).
   - Uji upload 1 gambar di `/admin/pengaturan` atau `/admin/berita`, lalu pastikan gambar ter-render dari `/uploads/...` dan masih ada setelah melakukan 1x redeploy backend (memastikan Volume `/app/storage/uploads` aktif).

---

## Catatan Keamanan & Produksi

- **Refresh Cookie Lintas Subdomain (`*.up.railway.app`)**: Refresh token admin (`marhas_rt`) otomatis memakai `SameSite=None; Secure; HttpOnly` saat `NODE_ENV=production` agar sesi login/refresh di panel `/admin` tetap bekerja mulus walau domain frontend dan backend berbeda.
- **Security Headers & Rate Limiting**: `frontend/next.config.ts` menyertakan `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, dan `Referrer-Policy: strict-origin-when-cross-origin`; backend dilindungi `helmet`, throttler (`120 req/60s`), `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`), serta sanitasi HTML.
- **Port Dinamis**: Baik NestJS (`process.env.PORT`) maupun `next start` menghormati port dinamis yang di-inject otomatis oleh Railway.

---

## Troubleshooting Cepat

| Gejala | Kemungkinan Penyebab | Solusi |
| --- | --- | --- |
| Backend crash saat startup dengan pesan `env.validation` | `DATABASE_URL` bukan `mysql://...` atau `JWT_ACCESS_SECRET` sama/kurang dari 32 char | Cek `DATABASE_URL=${{MySQL.MYSQL_URL}}` dan buat 2 JWT secret berbeda 64 hex |
| Login admin gagal / langsung logout setelah refresh halaman | `CORS_ORIGINS` belum mencantumkan domain frontend `https://...` atau salah ketik | Isi `CORS_ORIGINS` tanpa spasi/trailing slash dan redeploy backend |
| Gambar upload `/uploads/...` broken (404) setelah redeploy | Volume tidak ter-mount ke `/app/storage/uploads` atau `UPLOAD_DIR` berbeda | Samakan Railway Volume Mount Path dan `UPLOAD_DIR=/app/storage/uploads` |
| Frontend masih memanggil `localhost:4000` di browser | Variabel `NEXT_PUBLIC_*` diisi setelah build selesai | Trigger **Redeploy** manual pada service `frontend` |
| Data awal sekolah kosong (0 program / 0 ekstrakurikuler) | `npx prisma db seed` belum dijalankan | Jalankan `railway run --service backend npx prisma db seed` |
