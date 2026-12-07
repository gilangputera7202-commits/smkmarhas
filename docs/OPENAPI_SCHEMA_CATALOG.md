# OPENAPI 3.1 & FEATURE SCHEMA CATALOG - SMK MARHAS MARGAHAYU

Dokumen ini adalah referensi skema resmi ala **OpenAPI 3.1 / Swagger** untuk **seluruh fitur, komponen, model database, DTO validasi, dan endpoint REST API** pada platform SMK Marhas Margahayu.

- **Base URL Lokal**: `http://localhost:4000/api/v1`
- **Live Interactive Swagger UI**: `GET /api/v1/docs` (otomatis redirect dari root URL backend `/`)
- **Live Machine-Readable OpenAPI 3.1 Spec**: `GET /api/v1/docs/openapi.json`
- **Interactive Schema Explorer UI**: `/admin/panduan` (Tab `API Reference`)

---

## 1. Global Security & Envelope Schemas

### `SecuritySchemes`
| Scheme Key | Tipe OpenAPI | Lokasi / Header | Keterangan |
| :--- | :--- | :--- | :--- |
| `bearerAuth` | `http` (`bearer`, format `JWT`) | `Authorization: Bearer <token>` | Access token berumur `20m` dengan payload `{ sub, email, role }`. |
| `refreshCookieAuth` | `apiKey` (`in: cookie`) | Cookie `marhas_rt` | Refresh token `HttpOnly` berumur `7 hari` (`SameSite=None; Secure` di produksi). |

### `ApiSuccessEnvelope<T>`
```yaml
type: object
required: [success, data, timestamp]
properties:
  success:
    type: boolean
    const: true
  data:
    $ref: "#/components/schemas/T"
  timestamp:
    type: string
    format: date-time
```

### `ApiErrorEnvelope` (`AllExceptionsFilter`)
```yaml
type: object
required: [success, statusCode, errorCode, requestId, message, userMessage, technicalMessage, path, timestamp]
properties:
  success: { type: boolean, const: false }
  statusCode: { type: integer, example: 400 }
  errorCode:
    type: string
    enum:
      - VALIDATION_ERROR
      - AUTH_UNAUTHORIZED
      - AUTH_FORBIDDEN
      - RESOURCE_NOT_FOUND
      - RECORD_NOT_FOUND
      - UNIQUE_CONSTRAINT
      - FOREIGN_KEY_CONSTRAINT
      - VALUE_TOO_LONG
      - DATABASE_REQUEST_ERROR
      - PAYLOAD_TOO_LARGE
      - RATE_LIMIT_EXCEEDED
      - INTERNAL_SERVER_ERROR
  requestId: { type: string, example: "ERR-8A2F19C0" }
  message: { type: string, description: "Sama dengan userMessage untuk kompatibilitas klien" }
  userMessage: { type: string, description: "Pesan Bahasa Indonesia jelas untuk pengguna depan" }
  technicalMessage: { type: string, description: "Rincian teknis untuk developer/admin" }
  errors: { type: array, items: { type: string } }
  details: { type: object, additionalProperties: true }
  path: { type: string, example: "/api/v1/admin/news" }
  timestamp: { type: string, format: date-time }
```

---

## 2. Shared Enum Schemas

| Nama Enum | Nilai yang Diizinkan (`enum`) |
| :--- | :--- |
| `AdminRole` | `SUPER_ADMIN`, `HUMAS_EDITOR`, `BKK_OFFICER`, `SPMB_PANITIA` |
| `PublishStatus` | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| `AnnouncementCategory` | `SPMB`, `AKADEMIK`, `BKK`, `PRESTASI`, `UMUM` |
| `AnnouncementPriority` | `NORMAL`, `IMPORTANT`, `URGENT` |
| `AchievementLevel` | `KABUPATEN`, `PROVINSI`, `NASIONAL`, `INTERNASIONAL` |
| `JobMajor` | `SEMUA`, `PPLG`, `TEKNIK_MESIN` |
| `JobType` | `FULL_TIME`, `MAGANG_PKL` |
| `JobStatus` | `OPEN`, `CLOSED`, `DRAFT` |
| `ApplicationStatus` | `NEW`, `REVIEWING`, `INTERVIEW`, `ACCEPTED`, `REJECTED` |
| `InquiryStatus` | `UNREAD`, `READ`, `REPLIED`, `ARCHIVED` |
| `FacilityCampus` | `KAMPUS_1`, `KAMPUS_2` |
| `GalleryMediaType` | `PHOTO`, `VIDEO` |
| `BkkPosterCategory` | `LOWONGAN`, `MAGANG`, `CAMPUS_HIRING`, `INFO_BKK` |
| `EmbedPlatform` | `INSTAGRAM`, `YOUTUBE`, `TIKTOK`, `VIDEO_UPLOAD` |
| `AnalyticsMetricKey` | `page_views`, `news_reads`, `bkk_views`, `spmb_clicks` |

---

## 3. Skema Per Fitur & Modul (End-to-End Feature Contracts)

### 3.1 Modul Health & OpenAPI Spec
- **`GET /api/v1/health`** (`@Public()`)
  - **Response `200` (`HealthStatus`)**: `{ status: "healthy", database: "mysql-connected", uptimeSeconds: integer, service: "smk-marhas-api" }`
- **`GET /api/v1/docs`** (`@Public()`)
  - **Response `200` (`text/html`)**: Antarmuka interaktif **Swagger UI 5** untuk menguji seluruh endpoint API. Root URL backend (`/`, `/api`, `/api/v1`, `/docs`, `/swagger`) otomatis redirect `302` ke endpoint ini.
- **`GET /api/v1/docs/openapi.json`** (`@Public()`)
  - **Response `200`**: Dokumen JSON standar OpenAPI `3.1.0` murni (siap impor ke Swagger UI / Postman).

---

### 3.2 Modul Autentikasi & Sesi Perangkat (`/api/v1/auth`)
- **`POST /auth/login`** (`@Public()`, limit `8/60s`)
  - **Request (`LoginDto`)**: `email` (`string, email, max 191, required`), `password` (`string, min 6, max 128, required`).
  - **Response `200`**: `{ accessToken: string, user: { id, email, fullName, role: AdminRole, avatarUrl: string|null } }` + `Set-Cookie: marhas_rt`.
- **`POST /auth/refresh`** (`@Public()`, limit `20/60s`)
  - **Cookie / Body (`RefreshTokenDto`)**: Cookie `marhas_rt` atau body `{ refreshToken?: string }`.
  - **Response `200`**: `{ accessToken: string, user: AdminUser }`.
- **`POST /auth/logout`** (`@Public()`) -> `{ loggedOut: true }`.
- **`GET /auth/me`** (`bearerAuth`) -> `AdminUser`.
- **`PATCH /auth/password`** (`bearerAuth`)
  - **Request (`ChangePasswordDto`)**: `currentPassword` (`string, 6..128, required`), `newPassword` (`string, 8..128, required`).
- **`GET /auth/sessions`** (`bearerAuth`) -> `Array<{ id, ipAddress, userAgent, createdAt, expiresAt, isCurrent: boolean }>`.
- **`DELETE /auth/sessions/:id`** (`bearerAuth`) -> `{ revoked: true }`.

---

### 3.3 Modul Dashboard & Kesiapan Modul (`/admin` + `c-chart-21`)
- **UI**: `frontend/app/admin/page.tsx` + `frontend/components/ui/c-chart-21.tsx`
- **`GET /api/v1/admin/dashboard/stats`** (`bearerAuth`, semua role)
  - **Response `200` (`DashboardStats`)**:
    - `kpis`: `{ totalPublishedEntities, announcementsCount, achievementsCount, newsCount, programsCount, projectsCount, openJobsCount, totalApplicationsCount, newApplicationsCount, teachersCount, facilitiesCount, extracurricularsCount, galleriesCount, partnersCount, testimonialsCount, faqsCount, unreadInquiriesCount, totalInquiriesCount, mediaCount, totalMediaBytes, pendingReviewCount, draftOrPausedCount, moduleReadinessPct, totalNewsViews }` (seluruhnya `integer`).
    - `moduleReadiness`: `{ readinessPct: integer, totalEntities: integer, segments: Array<{ key: "perhatian"|"publikasi"|"karier"|"profil", label: string, count: integer }> }`.
    - `dailyAnalytics`: `Array<{ date: "YYYY-MM-DD", pageViews: integer, newsReads: integer, bkkViews: integer, spmbClicks: integer }>`.
    - `recentInquiries`: `Array<ContactInquiry>` (maks 5).
    - `recentApplications`: `Array<BkkApplication & { job: { id, title, companyName } }>` (maks 5).
    - `recentAuditLogs`: `Array<AuditLog>` (maks 8).

---

### 3.4 Modul Pengumuman (`/pengumuman` & `/admin/pengumuman`)
- **Entity (`Announcement`)**: `{ id, slug, title, summary, content (HTML), category: AnnouncementCategory, priority: AnnouncementPriority, isPinned: boolean, imageUrl: string|null, attachmentUrl: string|null, attachmentLabel: string|null, status: PublishStatus, publishedAt, expiresAt: string|null, authorId, createdAt, updatedAt }`.
- **Public**: `GET /public/announcements?category=&limit=`, `GET /public/announcements/:slugOrId`.
- **Admin (`UpsertAnnouncementDto` / `PatchAnnouncementDto`)**:
  - `POST /admin/announcements` & `PATCH /admin/announcements/:id` (Semua Role), `DELETE /admin/announcements/:id` (`SUPER_ADMIN`, `HUMAS_EDITOR`, `SPMB_PANITIA`).
  - Required saat POST: `title` (`3..255`), `summary` (`min 5`), `content` (`min 5`). Opsional: `category`, `priority`, `isPinned`, `imageUrl` (`max 500`), `attachmentUrl` (`max 500`), `attachmentLabel` (`max 150`), `status`, `expiresAt`.

---

### 3.5 Modul Berita Sekolah (`/berita` & `/admin/berita`)
- **Entity (`NewsArticle`)**: `{ id, slug, title, excerpt, content (HTML), category, imageUrl, authorName, authorRole, readTime, isFeatured: boolean, viewsCount: integer, videoUrl: string|null, embedUrl: string|null, embedId: string|null, mediaEmbed: MediaEmbed|null, status: PublishStatus, publishedAt, authorId, createdAt, updatedAt }`.
- **Public**: `GET /public/news?category=&limit=`, `GET /public/news/:slugOrId` (otomatis `viewsCount + 1`, menghormati toggle `media_upload_policy.allowExternalEmbeds`).
- **Admin (`CreateNewsDto` / `PatchNewsDto`, Roles: `SUPER_ADMIN`, `HUMAS_EDITOR`)**:
  - `GET / POST /admin/news`, `PATCH / DELETE /admin/news/:id`.
  - Required saat POST: `title` (`4..255`), `excerpt` (`min 8`), `content` (`min 15`), `category` (`max 80`), `imageUrl` (`max 500`). Opsional: `authorName` (`max 150`), `authorRole` (`max 150`), `readTime` (`max 40`), `videoUrl` (`max 500`), `embedUrl` (`max 12000`, mendukung tempel URL atau HTML `<blockquote>` Instagram), `embedId` (`max 100`, relasi `MediaEmbed` reusable), `isFeatured`, `status`.

---

### 3.6 Modul Prestasi Siswa (`/prestasi` & `/admin/prestasi`)
- **Entity (`Achievement`)**: `{ id, slug, title, rankTitle, level: AchievementLevel, year: integer, competitionName, organizer, studentNames, programId: string|null, category, description, imageUrl: string|null, certificateUrl: string|null, isFeatured: boolean, status: PublishStatus, achievedAt: string|null }`.
- **Public**: `GET /public/achievements?level=&year=&programCode=&limit=`, `GET /public/achievements/:slugOrId`.
- **Admin (`CreateAchievementDto` / `PatchAchievementDto`, Roles: `SUPER_ADMIN`, `HUMAS_EDITOR`)**:
  - `GET / POST /admin/achievements`, `PATCH / DELETE /admin/achievements/:id`.
  - Required saat POST: `title` (`3..255`), `rankTitle` (`2..120`), `year` (`int 2000..2100`), `competitionName` (`3..220`), `organizer` (`2..200`), `studentNames` (`2..255`), `description` (`min 5`). Opsional: `level`, `programId`, `category` (`max 100`), `imageUrl`, `certificateUrl`, `isFeatured`, `status`, `achievedAt`.

---

### 3.7 Modul Jurusan & Karya Siswa (`/jurusan/*` & `/admin/jurusan`)
- **Entity (`Program` & `ProgramProject`)**:
  - `Program`: `{ id, slug, code, name, shortName, tagline, description, accentColor, heroBgUrl, heroStudentLeftUrl, heroStudentRightUrl, headOfProgram, quotaInfo, competencies: Array<{title, desc}>, careerProspects: string[], toolsAndTech: string[], isActive, sortOrder, projects: ProgramProject[] }`.
  - `ProgramProject`: `{ id, programId, title, studentAuthor, batchYear, description, imageUrl, demoUrl, tags: string[], isFeatured, sortOrder }`.
- **Public**: `GET /public/programs`, `GET /public/programs/:slug`.
- **Admin (Roles: `SUPER_ADMIN`, `HUMAS_EDITOR`)**:
  - `GET /admin/programs`, `PATCH /admin/programs/:id` (`PatchProgramDto`).
  - `GET / POST /admin/program-projects` (`CreateProgramProjectDto`: required `programId`, `title` `3..200`, `studentAuthor` `2..180`, `description` `min 5`), `PATCH / DELETE /admin/program-projects/:id`.

---

### 3.8 Modul Bursa Kerja Khusus - BKK (`/bursa-kerja` & `/admin/bkk`)
- **Entity (`BkkJob`, `BkkApplication` & `BkkPoster`)**:
  - `BkkJob`: `{ id, slug, title, companyName, companyLogo, partnerId, major: JobMajor, jobType: JobType, location, cityTag, salaryRange, quota, deadline, deadlineLabel, summary, skills: string[], requirements: string[], documents: string[], isUrgent: boolean, status: JobStatus }`.
  - `BkkApplication`: `{ id, trackingCode, jobId, applicantName, whatsapp, email, batchClass, major, cvUrl, portfolioUrl, coverNote, status: ApplicationStatus, adminNotes, createdAt }`.
  - `BkkPoster`: `{ id, title, companyName, category: BkkPosterCategory, imageUrl, caption: string|null, linkUrl: string|null, isActive: boolean, sortOrder: integer, createdAt, updatedAt }`.
- **Public**:
  - `GET /public/bkk-posters` (cache 60s, maks `10` poster lowongan aktif untuk grid etalase atas `/bursa-kerja`).
  - `GET /public/bkk-jobs?major=&jobType=&status=&q=`, `GET /public/bkk-jobs/:slugOrId`.
  - `POST /public/bkk-jobs/:slugOrId/apply` (`multipart/form-data`, limit `6/60s`, `CreateBkkApplicationDto`: required `applicantName` `2..160`, `whatsapp` `8..40`, `major` `2..80`; opsional file `cv` PDF maks `3 MB`, `email`, `batchClass`, `portfolioUrl`, `coverNote`, honeypot `website`). Mengembalikan `{ trackingCode, applicantName, status }`.
  - `GET /public/bkk-applications/track?code=<trackingCode>&whatsapp=<nomor>` (limit `15/60s`).
- **Admin (Roles: `SUPER_ADMIN`, `BKK_OFFICER`)**:
  - `GET / POST /admin/bkk-posters` (`CreateBkkPosterDto`: required `title` `3..200`, `companyName` `2..180`, `imageUrl` `3..500`; opsional `category`, `caption`, `linkUrl`, `isActive` dibatasi maks `10` poster aktif, `sortOrder`), `PATCH / DELETE /admin/bkk-posters/:id`.
  - `GET / POST /admin/bkk-jobs` (`CreateBkkJobDto`: required `title` `3..220`, `companyName` `2..180`, `location` `max 150`, `salaryRange` `max 150`, `quota` `max 80`, `deadlineLabel` `max 80`, `summary` `min 5`), `PATCH / DELETE /admin/bkk-jobs/:id`.
  - `GET /admin/bkk-applications`, `PATCH /admin/bkk-applications/:id` (`PatchBkkApplicationDto`: `status?: ApplicationStatus`, `adminNotes?: string`), `DELETE /admin/bkk-applications/:id`, `GET /admin/bkk-applications/export` (`text/csv`).

---

### 3.9 Modul Profil Sekolah: Guru, Sarana, Ekskul & Galeri (`/admin/profil-sekolah`)
- **Guru & Staf (`TeacherStaff` - `/guru-staf` & `/admin/teachers`)**:
  - `CreateTeacherDto` (Roles: `SUPER_ADMIN`, `HUMAS_EDITOR`): required `fullName` (`2..160`), `roleTitle` (`max 160`), `unit` (`max 120`); opsional `slug` (`max 191`), `nipNuptk` (`max 60`), `bio`, `education` (`max 255`), `expertise` (`max 255`), `experience`, `email` (`max 160`), `photoUrl` (`max 500`), `isFeatured`, `isLeadership`, `orgTier` (`int 1..4`), `reportsToId` (`max 191`), `isActive`, `sortOrder`.
- **Sarana (`Facility` - `/fasilitas` & `/admin/facilities`)**:
  - `CreateFacilityDto`: required `title` (`3..200`), `subtitle` (`max 200`), `category` (`max 100`), `description` (`min 5`), `capacity` (`max 100`), `imageUrl` (`max 500`); opsional `specs` (`string[]`), `campus` (`KAMPUS_1`|`KAMPUS_2`), `gallery_images`, `showOnHome`, `isActive`, `sortOrder`.
- **Ekstrakurikuler (`Extracurricular` - `/ekstrakurikuler`, `/ekstrakurikuler/[slug]` & `/admin/extracurriculars`)**:
  - Public: `GET /public/extracurriculars`, `GET /public/extracurriculars/:slug` (mengembalikan objek lengkap beserta `objectives`, `activities`, dan `gallery_images`).
  - `CreateExtracurricularDto`: required `title` (`2..180`), `category` (`max 100`), `schedule` (`max 120`), `description` (`min 5`), `imageUrl` (`max 500`); opsional `coachName` (`max 150`), `achievementsNote` (`max 255`), `isActive`, `sortOrder`.
- **Galeri (`GalleryItem` - `/galeri` & `/admin/galleries`)**:
  - `CreateGalleryDto`: required `title` (`2..200`), `category` (`max 80`), `imageUrl` (`max 500`); opsional `caption`, `eventDate` (`max 60`), `media_type` (`PHOTO`|`VIDEO`), `video_url` (`max 500`), `isFeatured`, `sortOrder`.

---

### 3.10 Modul Interaksi Publik, Mitra, Testimoni & FAQ (`/admin/interaksi`)
- **Kotak Masuk (`ContactInquiry` - `/kontak` & `/admin/inquiries`)**:
  - Public `POST /public/inquiries` (limit `6/60s`, `CreatePublicInquiryDto`: required `firstName` `2..100`, `email`, `message` `8..3000`; opsional `lastName`, `phone`, `subject`, honeypot `website`).
  - Admin `GET /admin/inquiries`, `PATCH /admin/inquiries/:id` (`status?: InquiryStatus`, `internalNotes?: string`), `DELETE /admin/inquiries/:id` (`SUPER_ADMIN`).
- **Mitra Industri (`IndustryPartner` - `/admin/partners`, Roles: Super/Humas/BKK)**:
  - `CreatePartnerDto`: required `name` (`2..160`), `logoUrl` (`max 500`); opsional `websiteUrl`, `sector` (`max 120`), `city` (`max 100`), `isWordmark`, `marqueeRow` (`int 1..2`), `isFeatured`, `sortOrder`.
- **Testimoni (`Testimonial` - `/admin/testimonials`, Roles: Super/Humas/SPMB)**:
  - `CreateTestimonialDto`: required `headline` (`3..200`), `quote` (`min 5`), `authorName` (`max 150`), `authorRole` (`max 160`), `imageUrl` (`max 500`); opsional `imageBg`, `isActive`, `sortOrder`.
- **FAQ (`Faq` - `/admin/faqs`, Roles: Super/Humas/SPMB)**:
  - `CreateFaqDto`: required `question` (`5..300`), `answer` (`min 5`); opsional `category` (`max 80`), `isActive`, `sortOrder`.

---

### 3.11 Modul Pustaka Media Drive, Pengaman Video & Pustaka Embed Reusable (`/admin/pustaka` & `/api/v1/admin/media`, `/api/v1/admin/embeds`)
- **`GET /admin/media/policy`** (Semua Role):
  - Response `200` (`MediaUploadPolicy`): `{ allowVideoUpload: boolean, maxVideoSizeMb: integer (1..50), maxImageSizeMb: integer (1..20), maxDocSizeMb: integer (1..25), allowExternalEmbeds: boolean }` (dikelola melalui `school_settings['media_upload_policy']` di `/admin/pengaturan`).
- **`POST /admin/media/upload`** (`multipart/form-data`, Semua Role):
  - Fields: `file` (`binary`, wajib magic bytes `JPG`/`PNG`/`WebP`, `PDF`, atau video `MP4`/`WebM` sesuai kebijakan `media_upload_policy`), `folder` (`string`, opsional). Jika `allowVideoUpload === false`, unggahan video ditolak `403 Forbidden`.
  - Response `201`: `MediaAsset & { fullUrl: string }`.
- **`GET /admin/media/library`** (Semua Role):
  - Query: `q?: string`, `folder?: string`, `type?: "all"|"image"|"pdf"|"video"`, `skip?: integer`, `take?: integer (1..100)`.
  - Response `200`: `{ items: MediaAsset[], total: integer, hasMore: boolean, summary: { totalFiles: integer, totalBytes: integer, folders: string[] } }`.
- **`DELETE /admin/media/:id`** (`SUPER_ADMIN`, `HUMAS_EDITOR`) -> `{ deleted: true, id: string }`.
- **Pustaka Embed Reusable (`MediaEmbed`)**:
  - **Public**: `GET /public/embeds?page=<pageKey>` (cache 60s, mengembalikan embed aktif sesuai `targetPages`; otomatis menonaktifkan embed eksternal jika `allowExternalEmbeds === false`).
  - **Admin**: `GET / POST / PATCH /admin/embeds` (Semua Role), `DELETE /admin/embeds/:id` (`SUPER_ADMIN`, `HUMAS_EDITOR`, `BKK_OFFICER`).
  - **Request (`CreateMediaEmbedDto`)**: `title` (`3..220`, required), `sourceUrl` (`5..12000`, required, menerima URL langsung Instagram/YouTube/TikTok, path `/uploads/...mp4|webm`, maupun kode HTML `<blockquote>` Instagram), `caption?` (`max 4000`), `thumbnailUrl?` (`max 500`), `targetPages?` (`string[]`), `isActive?`, `sortOrder?`.

---

### 3.12 Modul Dokumentasi `.md` & OpenAPI Registry (`/admin/panduan` & `/api/v1/admin/docs`)
- **Entity (`ApiDocDocument`)**: `{ id, slug, title, tab: "guide"|"api"|"tech", groupName, summary, content (Markdown), openapiSpec: object|null, originalName, mimeType, sizeBytes, fileUrl, uploadedById, createdAt, updatedAt }`.
- **`GET /api/v1/docs`** (`@Public()`)
  - **Response `200` (`text/html`)**: Antarmuka interaktif **Swagger UI 5** untuk menguji seluruh endpoint API. Root URL backend (`/`, `/api`, `/api/v1`, `/docs`, `/swagger`) otomatis redirect `302` ke endpoint ini.
- **`GET /api/v1/docs/openapi.json`** (`@Public()`): Mengembalikan spesifikasi penuh OpenAPI `3.1.0`.
- **`GET /api/v1/admin/docs`** (`bearerAuth`, Semua Role): Daftar seluruh dokumen `.md` & OpenAPI yang tersimpan (`?tab=&q=`).
- **`POST /api/v1/admin/docs/upload`** (`bearerAuth`, Semua Role, `multipart/form-data`):
  - Fields: `file` (`binary`, ekstensi `.md`, `.markdown`, `.txt`, `.json`, `.yaml`, `.yml`, maks `5 MB`), `title?: string`, `tab?: "guide"|"api"|"tech"`, `groupName?: string`, `summary?: string`, `openapiSpec?: string (JSON)`.
  - Menyimpan salinan fisik ke `/uploads/docs/YYYY/MM/<filename>` serta baris `ApiDocDocument` di MySQL.
- **`POST /api/v1/admin/docs/markdown`** (`bearerAuth`, Semua Role, `application/json`):
  - Body (`CreateMarkdownDocDto`): `title` (`3..220`), `content` (`min 10`), `tab?`, `groupName?`, `summary?`, `openapiSpec?`.
- **`GET /api/v1/admin/docs/:id/raw`** (`bearerAuth`, Semua Role): Mengambil isi mentah `.md` (`text/markdown`).
- **`PATCH /api/v1/admin/docs/:id`** & **`DELETE /api/v1/admin/docs/:id`** (`SUPER_ADMIN`, `HUMAS_EDITOR`).

---

### 3.13 Modul Pengaturan, Akun Operator & Audit Log (`/admin/pengaturan`)
- **`GET /admin/settings`** (Semua Role), **`PUT /admin/settings/:key`** (`SUPER_ADMIN`, `SPMB_PANITIA`, Body `UpdateSettingDto`: `{ value: object, description?: string }`).
- **`GET / POST /admin/users`** (`CreateAdminUserDto`: `email`, `password` `8..128`, `fullName` `2..150`, `role: AdminRole`, `isActive?`), **`PATCH / DELETE /admin/users/:id`** (Khusus `SUPER_ADMIN`).
- **`GET /admin/audit-logs?limit=80`** (Semua Role) -> `Array<AuditLog>`.
