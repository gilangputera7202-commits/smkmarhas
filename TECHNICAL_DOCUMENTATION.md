<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./frontend/public/images/brand-marhas-white.png" />
  <source media="(prefers-color-scheme: light)" srcset="./frontend/public/images/brand-marhas-dark.png" />
  <img src="./frontend/public/images/brand-marhas-dark.png" alt="SMK Marhas Margahayu - Technical & Developer Guide" width="400" />
</picture>

<h2>Buku Pegangan Teknisi, Developer &amp; Panduan Modifikasi Kode (Coding Cookbook + Emergency Runbook)</h2>

<p>
  <a href="./README.md">Monorepo Root</a> &middot;
  <a href="#1-peta-cepat-kalau-mau-ubah-x-edit-file-mana">Peta Edit File</a> &middot;
  <a href="#2-resep-database--prisma-migrasi-aman">Prisma &amp; DB</a> &middot;
  <a href="#3-resep-coding-backend-nestjs-11">Coding Backend</a> &middot;
  <a href="#4-resep-coding-frontend-nextjs-16--admin-ui">Coding Frontend</a> &middot;
  <a href="#6-playbook-darurat-kalau-ada-masalah-di-server">Playbook Darurat</a>
</p>

</div>

---

Dokumen ini dibuat khusus untuk **Tim IT, Programmer Penerus, dan Teknisi SMK Marhas Margahayu** ketika perlu melakukan perubahan kodingan, menambah fitur/kolom baru, mengubah tampilan, atau menangani insiden darurat di server lokal, Railway, maupun VPS.

> Dokumentasi ini juga tersedia secara interaktif di dalam dashboard admin pada menu paling bawah: **`/admin/panduan` -> Tab `Panduan Teknisi`**.

---

## 1. Peta Cepat: "Kalau Mau Ubah X, Edit File Mana?"

Gunakan tabel ini sebagai kompas pertama sebelum menyentuh kode:

| Kebutuhan Perubahan / Kasus | File yang Harus Diedit | Catatan Penting |
| :--- | :--- | :--- |
| **Ubah warna utama hijau/emas, font, atau warna chart** | `frontend/app/globals.css` & `frontend/app/layout.tsx` | Token CSS utama: `--marhas-primary` (`#0f6e47`), `--marhas-accent` (`#f4c430`), `--chart-1` s.d. `--chart-5`, plus blok `.dark`. |
| **Ubah menu navigasi atas (Navbar publik)** | `frontend/components/Navbar.tsx` | Periksa tampilan desktop dan drawer mobile. |
| **Ubah Footer publik / alamat / link sosmed** | Lewat UI `/admin/pengaturan` (`contact_info`), atau layout di `frontend/components/Footer.tsx` | Data teks diambil dinamis dari `SettingsContext` (`frontend/lib/settings-context.tsx`). |
| **Ubah Hero Beranda / Sambutan Kepala Sekolah** | `frontend/components/HeroSection.tsx`, `frontend/components/PrincipalWelcomeSection.tsx` | Foto & nama Kepsek juga dapat diubah tanpa koding lewat `/admin/pengaturan` (`general_info`). |
| **Ubah tampilan Bagan Struktur Organisasi Guru** | `frontend/components/ManagementOrgTree.tsx` | Urutan kartu mengikuti `orgTier` (`1..5`), garis relasi mengikuti `reportsToId`, mendukung `Ctrl+Scroll` di PC dan cubit 2 jari (*pinch-to-zoom*) + geser di mobile. |
| **Ubah cache bundle beranda / performa mobile** | `frontend/lib/home-bundle.ts` & `frontend/lib/settings-context.tsx` | Menggabungkan pembacaan data beranda ke 1 request `GET /public/home` dan menunda hit `page_views` via `requestIdleCallback`. |
| **Tambah menu baru / konfirmasi keluar di Sidebar Admin (`/admin/*`)** | `frontend/components/admin/AdminShell.tsx` (`NAV_ITEMS` & `handleLogout`) & `frontend/components/admin/AdminModal.tsx` (`confirmClose`) | Gunakan `confirmAction(...)` dari `useAdmin()`, jangan gunakan `window.confirm`. |
| **Ubah komponen Dropdown / Select di Admin** | `frontend/components/admin/AdminSelect.tsx` | Menggunakan `createPortal` ke `document.body` supaya tidak terpotong tabel/modal. Jangan ganti dengan `<select>` HTML biasa. |
| **Ubah Grafik Donat Kesiapan Modul Dashboard** | `frontend/components/ui/c-chart-21.tsx` & `backend/src/modules/admin/admin.service.ts` (`getDashboardStats`) | Frontend memuat chart secara lazy (`next/dynamic`, `ssr: false`). |
| **Tambah/ubah halaman Panduan & API di Admin** | `frontend/lib/admin-docs-data.ts` & `frontend/app/admin/panduan/page.tsx` | Tambah objek baru ke array `DOC_PAGES` (`tab: "guide" | "api" | "tech"`). |
| **Ubah batas ukuran foto/PDF atau resolusi kompresi WebP** | `backend/.env` (`MAX_IMAGE_SIZE_MB`, `MAX_DOC_SIZE_MB`) & `backend/src/modules/media/media.service.ts` | Ceiling Multer ada di `media.controller.ts` (`fileSize: 10 * 1024 * 1024`), kompresi Sharp ada di `media.service.ts` (`width: 1920`, `quality: 84`). |
| **Ubah durasi sesi login / batas kunci akun gagal login** | `backend/.env` (`JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_DAYS`) & `backend/src/modules/auth/auth.service.ts` | Default lockout: `failedLoginCount >= 5` mengunci akun `15` menit; sandi memakai `argon2id` dan refresh token memakai `sha256` waktu-konstan. |
| **Ubah terjemahan pesan error validasi bahasa Indonesia** | `backend/src/common/filters/all-exceptions.filter.ts` | Tambahkan nama field baru ke objek `FIELD_LABELS` agar pesan ke user tetap ramah. |
| **Izinkan tag HTML baru di editor berita/pengumuman** | `backend/src/common/utils/sanitize.util.ts` (`sanitizeRichHtml`) & `frontend/components/admin/RichContentEditor.tsx` | Tag yang tidak ada di allowlist `sanitizeRichHtml` otomatis dibersihkan demi mencegah XSS. |
| **Tambah jurusan ke-3 (misal selain PPLG & Teknik Mesin)** | `backend/prisma/schema.prisma` (enum `JobMajor`), `backend/prisma/seed.ts`, dan buat halaman baru di `frontend/app/jurusan/<slug>/page.tsx` | Jalankan migrasi Prisma setelah mengubah enum `JobMajor`. |

---

## 2. Resep Database & Prisma (Migrasi Aman)

### Aturan Emas Database
1. **DILARANG** menjalankan `npx prisma migrate reset` atau `npx prisma db push --accept-data-loss` pada database produksi (Railway / VPS) karena akan menghapus data sekolah.
2. Selalu buat perubahan di komputer lokal terlebih dahulu menggunakan `prisma migrate dev`, lalu commit folder migrasi baru di `backend/prisma/migrations/` ke Git. Saat dideploy ke Railway, skrip `npm run start:railway` otomatis menjalankan `prisma migrate deploy` dengan aman.

### Langkah Menambah Kolom Baru (Contoh: Menambah `instagramUrl` pada Tabel `TeacherStaff`)

**Langkah 1 - Edit `backend/prisma/schema.prisma`:**
```prisma
model TeacherStaff {
  // ... kolom yang sudah ada ...
  email        String?  @db.VarChar(160)
  instagramUrl String?  @map("instagram_url") @db.VarChar(255) // <-- Kolom baru (opsional agar data lama aman)
  photoUrl     String?  @map("photo_url") @db.VarChar(500)
}
```
> **Tips Aman Produksi:** Saat menambah kolom pada tabel yang sudah berisi data, jadikan kolom tersebut opsional (`String?`) atau beri nilai `@default(...)` agar baris lama tidak gagal migrasi.

**Langkah 2 - Buat file migrasi SQL & regenerasi Prisma Client di lokal:**
```bash
cd backend
npx prisma migrate dev --name add_teacher_instagram_url
npx prisma generate
```

**Langkah 3 - Tambahkan field ke DTO Backend (`backend/src/modules/admin/dto/admin.dto.ts`):**
> **SANGAT PENTING:** Backend mengaktifkan `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`. Jika frontend mengirim field JSON yang belum didaftarkan di class DTO memakai decorator `class-validator`, backend akan **menolak request dengan HTTP 400 (`VALIDATION_ERROR`: Kolom tidak dikenali oleh sistem)**!

```ts
export class CreateTeacherDto {
  // ... field lainnya ...
  @IsOptional()
  @IsString()
  @MaxLength(255)
  instagramUrl?: string;
}
```

---

## 3. Resep Coding Backend (NestJS 11)

### Arsitektur Wajib Saat Membuat / Mengubah Fitur Backend
Setiap endpoint di `backend/src/` melewati urutan otomatis berikut:
1. **`ThrottlerGuard`**: Membatasi `120 request / 60 detik` per IP secara global (bisa diperketat per route dengan `@Throttle({ default: { limit: 6, ttl: 60_000 } })`).
2. **`JwtAuthGuard`**: Semua route **wajib login JWT** kecuali diberi decorator `@Public()`.
3. **`RolesGuard`**: Memeriksa `@Roles(AdminRole.SUPER_ADMIN, ...)`. `SUPER_ADMIN` otomatis lolos semua role.
4. **`ValidationPipe`**: Memvalidasi class DTO dan menolak field liar.
5. **`ResponseInterceptor`**: Membungkus return value menjadi `{ success: true, data: ..., timestamp: "..." }`. Anda **cukup me-return data murni** dari service/controller tanpa membungkus `{ success: true }` manual.
6. **`AllExceptionsFilter`**: Menangkap semua `HttpException` dan error Prisma (`P2002`, `P2003`, `P2025`, `P2000`), lalu mengirim `userMessage` (untuk pengguna akhir) sekaligus `errorCode`, `requestId`, dan `technicalMessage` (untuk developer).

### Contoh Lengkap Menambah Endpoint Admin Baru

**1. Buat DTO di `backend/src/modules/admin/dto/admin.dto.ts`:**
```ts
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAgendaDto {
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
}
```

**2. Buat fungsi di `backend/src/modules/admin/admin.service.ts`:**
Selalu bersihkan input teks dengan `sanitizePlainText` / `sanitizeRichHtml` dan panggil **`this.afterWrite(...)`** setelah `create` / `update` / `delete` supaya cache beranda publik (`60 detik`) langsung di-reset dan aksi tercatat ke `AuditLog`!
```ts
async createAgenda(
  dto: CreateAgendaDto,
  user: AuthenticatedUser,
  ip?: string,
) {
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
    summary: `Menambahkan agenda sekolah "${created.title}"`,
    ip,
  });

  return created;
}
```

**3. Daftarkan route di `backend/src/modules/admin/admin.controller.ts`:**
```ts
@Roles(AdminRole.SUPER_ADMIN, AdminRole.HUMAS_EDITOR)
@Post('agendas')
createAgenda(
  @Body() dto: CreateAgendaDto,
  @CurrentUser() user: AuthenticatedUser,
  @Req() req: AuthenticatedRequest,
) {
  return this.adminService.createAgenda(dto, user, req.ip);
}
```

### Contoh Endpoint Publik dengan Cache 60 Detik (`public.service.ts`)
Jika membuat query berat untuk halaman pengunjung, bungkus dengan `this.cache.getOrSet`:
```ts
async getPublicAgendas() {
  return this.cache.getOrSet('public:agendas', 60_000, async () => {
    return this.prisma.agenda.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  });
}
```

---

## 4. Resep Coding Frontend (Next.js 16 & Admin UI)

### A. Mengambil Data di Halaman Publik (Server Component vs Client Component)

1. **Di Server Component (`app/nama-halaman/page.tsx`)** -> Gunakan `serverFetch` dari `@/lib/server-api` (otomatis memakai jaringan internal cepat `INTERNAL_API_URL` dengan batas timeout `3.5 detik` agar SSR tidak pernah menggantung):
   ```tsx
   import { serverFetch } from "@/lib/server-api";
   import { resolveMediaUrl } from "@/lib/api";

   export default async function AgendaPublikPage() {
     const items = (await serverFetch<Array<{ id: string; title: string; imageUrl?: string }>>("/public/agendas")) ?? [];
     return (
       <main>
         {items.map((item) => (
           <article key={item.id}>
             <h2>{item.title}</h2>
             {item.imageUrl && <img src={resolveMediaUrl(item.imageUrl)} alt={item.title} />}
           </article>
         ))}
       </main>
     );
   }
   ```
   > **Selalu bungkus path gambar backend dengan `resolveMediaUrl(url)`** supaya path relatif `/uploads/2026/12/xxx.webp` otomatis berubah menjadi URL penuh `https://<backend-domain>/uploads/...`.

2. **Di Client Component (`"use client"`)** -> Gunakan `publicFetch` (GET) atau `publicPost` (POST form publik) dari `@/lib/api`.

### B. Standar Pembuatan Halaman Baru di Ruang Kerja Admin (`/admin/*`)

Saat membuat atau memodifikasi halaman di `frontend/app/admin/...`, gunakan 5 perkakas standar proyek ini agar tampilan, dark mode, dropdown, konfirmasi, dan pesan error seragam 100%:

1. **`useAdmin()` (`@/lib/admin-context`)**:
   - `adminRequest<T>(path, options)`: Otomatis menyisipkan Bearer token JWT dan melakukan silent refresh ke `/auth/refresh` bila token `20m` kedaluwarsa.
   - `confirmAction({ title, description, confirmLabel, tone })`: **Wajib dipakai** sebelum menghapus data atau mengubah status sensitif (menggantikan `window.confirm` bawaan browser yang dilarang).
   - `showToast(msg, "success")` & `showErrorToast(err)`: Menampilkan toast kapsul dengan pesan ramah pengguna + detail kode teknis (`ERR-XXXX`) untuk admin.
2. **`useMinimalAdminTheme()` & `MinimalPageHeader` (`@/components/admin/AdminPrimitives`)**: Menyediakan class `card`, `subtleCard`, `input`, `label`, `pillBtn` yang otomatis beradaptasi antara Light Mode dan Dark Mode.
3. **`AdminSelect` (`@/components/admin/AdminSelect`)**: Komponen combobox modern berbasis Portal lengkap dengan dot warna status (`tone: "success" | "warning" | "danger" | "info" | "accent" | "neutral"`) dan fitur pencarian (`searchable`).
4. **`ImageUploadField` & `DocumentUploadField`**: Otomatis terhubung ke `/admin/media/upload` **dan** memiliki tombol pemilih file dari **Pustaka Media (`/admin/pustaka`)** via `MediaPickerModal`.
5. **`Skeleton` (`@/components/ui/skeleton`)**: Gunakan untuk loading state tabel/kartu supaya layar tidak berkedip atau melompat (*zero layout shift*).

**Contoh Pola Kode Standar Aksi Kritis & Error Handling di Admin:**
```tsx
const { adminRequest, confirmAction, showToast, showErrorToast } = useAdmin();

const handleDelete = async (id: string, title: string) => {
  const ok = await confirmAction({
    title: "Hapus Data Secara Permanen?",
    description: `Data "${title}" akan dihapus dari sistem dan tidak dapat dikembalikan.`,
    confirmLabel: "Ya, Hapus",
    tone: "danger",
    badgeText: "Tindakan Permanen",
  });
  if (!ok) return;

  try {
    await adminRequest(`/admin/agendas/${id}`, { method: "DELETE" });
    showToast("Data berhasil dihapus.");
    await loadData();
  } catch (err) {
    // Otomatis menampilkan userMessage + kode ERR-XXXX | HTTP status | technicalMessage
    showErrorToast(err, "Gagal menghapus data.");
  }
};
```

---

## 5. Checklist Wajib Sebelum Commit / Deploy Setelah Ngoding

Setiap selesai mengubah kodingan di `backend` atau `frontend`, jalankan urutan pengecekan ini di terminal agar **100% dijamin tidak gagal build di Railway**:

```powershell
# 1. Cek kompilasi TypeScript & build Backend
cd D:\Company_Profile_Marhas\backend
npx prisma generate
npm run build

# 2. Cek ESLint, TypeScript, & Production Build Frontend
cd D:\Company_Profile_Marhas\frontend
npm run lint
npx tsc --noEmit
npm run build
```
> **Aturan Gaya Konten Proyek:** Jangan menggunakan karakter *em-dash* (`\u2014`) pada teks UI, seed, maupun dokumentasi; gunakan tanda hubung biasa (`-`) atau kalimat langsung.

---

## 6. Playbook Darurat ("Kalau Ada Masalah di Server")

### Kasus 1: Lupa Password `SUPER_ADMIN` atau Semua Admin Tidak Bisa Masuk
Jalankan skrip one-liner ini di folder `backend` (baik di terminal lokal, VPS, maupun Railway Shell) untuk mereset password `admin@smkmarhas.sch.id` sekaligus membuka kunci akun tanpa menyentuh data lain:

```bash
cd backend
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
  console.log("SUKSES: Password Super Admin berhasil direset!");
})().finally(() => p.$disconnect());
'
```

### Kasus 2: Akun Operator Terkunci 15 Menit Karena Salah Password 5 Kali
Jika seorang staf Humas/BKK salah memasukkan kata sandi 5 kali berturut-turut, kolom `locked_until` akan aktif selama 15 menit. Untuk membukanya seketika via MySQL query:

```sql
UPDATE users
SET failed_login_count = 0, locked_until = NULL
WHERE email = 'humas@smkmarhas.sch.id';
```

### Kasus 3: Muncul Toast Merah dengan Kode `ERR-XXXXXXXX` di Dashboard Admin
Setiap pesan error di ruang kerja admin menampilkan baris kedua berformat:
`VALIDATION_ERROR | HTTP 400 | ERR-8A2F19C0 | Validation failed (1 field error)`

Cara melacaknya:
1. Salin kode **`ERR-8A2F19C0`**, lalu cari di log backend (`pm2 logs` di VPS atau tab **Deploy Logs** di Railway). Backend mencatat baris lengkap URL, method, dan stack trace dengan ID tersebut.
2. Arti cepat `errorCode`:
   - **`VALIDATION_ERROR` (HTTP 400)**: Ada kolom wajib yang kurang panjang, format URL/email salah, **atau** frontend mengirim properti JSON tambahan yang belum ada di class DTO (`forbidNonWhitelisted`).
   - **`UNIQUE_CONSTRAINT` (HTTP 409)**: Judul/slug atau email yang sama persis sudah terpakai.
   - **`FOREIGN_KEY_CONSTRAINT` (HTTP 400)**: Mencoba menghubungkan ke `programId` / `partnerId` / `reportsToId` yang sudah tidak ada.
   - **`PAYLOAD_TOO_LARGE` (HTTP 413)**: File melebihi batas (`5 MB` untuk foto, `10 MB` untuk PDF admin, `3 MB` untuk CV pelamar publik).
   - **`AUTH_FORBIDDEN` (HTTP 403)**: Role operator yang sedang login tidak memiliki izin pada endpoint tersebut.

### Kasus 4: Restore Database & Media dari Backup (`scripts/backup-mysql.sh`)
Jika terjadi kesalahan fatal pada data di VPS, pulihkan file backup harian dari `/var/backups/smk-marhas`:

```bash
# 1. Restore database MySQL dari file .sql.gz
gunzip < /var/backups/smk-marhas/db_smk_marhas_YYYYMMDD_HHMMSS.sql.gz | mysql -u marhas_app -p smk_marhas_db

# 2. Restore folder media uploads dari file .tar.gz
tar -xzf /var/backups/smk-marhas/uploads_YYYYMMDD_HHMMSS.tar.gz -C /var/www/Company_Profile_Marhas/backend/storage/
```

### Kasus 5: Perubahan Pengaturan / Berita Tidak Langsung Muncul atau Gambar 404
- **Data publik terlambat berubah**: Jika mengubah database **langsung lewat SQL manual/phpMyAdmin** (bukan lewat panel `/admin`), cache in-memory `AppCacheService` akan menahan data lama maksimal **60 detik** (atau restart service backend). Jika mengedit lewat `/admin`, cache otomatis langsung bersih detik itu juga.
- **Gambar `/uploads/...` 404 setelah redeploy di Railway**: Pastikan pada service `backend` sudah terpasang **Railway Volume** dengan Mount Path persis `/app/storage/uploads` dan env `UPLOAD_DIR=/app/storage/uploads`.
- **Variabel `NEXT_PUBLIC_*` sudah diubah di Railway tapi frontend masih menembak URL lama**: Variabel `NEXT_PUBLIC_*` ditanam saat `next build`. Wajib klik **Redeploy** pada service `frontend` setiap kali mengubah URL API/domain.
