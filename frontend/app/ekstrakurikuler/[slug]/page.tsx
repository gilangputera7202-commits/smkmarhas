import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import EditorialBackButton from "@/components/EditorialBackButton";
import Navbar from "@/components/Navbar";
import RichContentRenderer from "@/components/RichContentRenderer";
import ShareBar from "@/components/ShareBar";
import { resolveMediaUrl } from "@/lib/api";
import {
  buildBackHref,
  pickRelatedItems,
} from "@/lib/editorial-utils";
import {
  EKSKUL_FALLBACK_RECORDS,
  type ExtracurricularRecord,
  resolveEkskulImage,
  slugifyEkskul,
} from "@/lib/extracurriculars-data";
import { serverFetch } from "@/lib/server-api";

async function fetchExtracurricularBySlug(
  slug: string,
): Promise<ExtracurricularRecord | null> {
  const fromApi = await serverFetch<ExtracurricularRecord>(
    `/public/extracurriculars/${slug}`,
  );
  if (fromApi) {
    return {
      ...fromApi,
      slug: fromApi.slug || slug,
      imageUrl: resolveEkskulImage(fromApi.slug || slug, fromApi.imageUrl),
      objectives: Array.isArray(fromApi.objectives) ? fromApi.objectives : [],
      activities: Array.isArray(fromApi.activities) ? fromApi.activities : [],
      gallery_images: Array.isArray(fromApi.gallery_images)
        ? fromApi.gallery_images
        : [],
    };
  }
  return (
    EKSKUL_FALLBACK_RECORDS.find((item) => item.slug === slug) ?? null
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await fetchExtracurricularBySlug(slug);
  if (!item) return { title: "Rincian Ekstrakurikuler" };
  const ogImg = resolveMediaUrl(item.imageUrl);
  return {
    title: `${item.title} - Ekstrakurikuler SMK Marhas`,
    description: item.description,
    openGraph: {
      type: "article",
      title: `${item.title} - Ekstrakurikuler SMK Marhas Margahayu`,
      description: item.description,
      images: ogImg ? [{ url: ogImg, alt: item.title }] : undefined,
    },
  };
}

async function EkstrakurikulerDetailContent({
  paramsPromise,
  searchParamsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
  searchParamsPromise: Promise<{ from?: string }>;
}) {
  const [{ slug }, { from }] = await Promise.all([
    paramsPromise,
    searchParamsPromise,
  ]);

  const [item, apiList] = await Promise.all([
    fetchExtracurricularBySlug(slug),
    serverFetch<ExtracurricularRecord[]>("/public/extracurriculars"),
  ]);

  if (!item) {
    notFound();
  }

  const allItems = (apiList && apiList.length > 0
    ? apiList.map((d) => ({
        ...d,
        slug: d.slug || slugifyEkskul(d.title),
        imageUrl: resolveEkskulImage(d.slug, d.imageUrl),
      }))
    : EKSKUL_FALLBACK_RECORDS);

  const backHref = buildBackHref("/ekstrakurikuler", from);
  const related = pickRelatedItems(
    allItems,
    item.slug,
    (row) => row.category === item.category,
    5,
  );

  const galleryPhotos = Array.from(
    new Set(
      [item.imageUrl, ...(item.gallery_images || [])].filter(Boolean),
    ),
  );

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1280px] px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        {/* Top Back Navigation & Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <EditorialBackButton
            href={backHref}
            label="Kembali ke Ekstrakurikuler"
          />
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-500"
          >
            <Link
              href="/"
              prefetch={false}
              className="hover:text-slate-900 hover:underline"
            >
              Beranda
            </Link>
            <span>/</span>
            <Link
              href={backHref}
              prefetch={false}
              className="hover:text-slate-900 hover:underline"
            >
              Ekstrakurikuler
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-900">{item.category}</span>
          </nav>
        </div>

        {/* Clean Hero Cover Photo at Top */}
        <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-slate-100">
          <img
            src={resolveMediaUrl(item.imageUrl)}
            alt={item.title}
            decoding="async"
            className="h-[250px] w-full object-cover object-center sm:h-[380px] lg:h-[460px]"
          />
        </div>

        {/* Two-Column Detail Body */}
        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <article className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] sm:p-10 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#0b2340] px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                {item.category}
              </span>
              <span className="rounded-md bg-sky-50 px-3 py-1 text-[11px] font-bold text-[#007cc3]">
                {item.schedule}
              </span>
            </div>

            <h1 className="font-display mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {item.title}
            </h1>

            {/* Highlight Info Strip */}
            <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs sm:grid-cols-3">
              <div>
                <p className="font-semibold text-slate-400 uppercase">
                  Jadwal Latihan
                </p>
                <p className="mt-1 font-bold text-slate-900">{item.schedule}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-400 uppercase">
                  Pembina / Pelatih
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {item.coachName || "Tim Pembina Kesiswaan"}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-400 uppercase">
                  Sorotan Capaian
                </p>
                <p className="mt-1 font-bold text-[#007cc3]">
                  {item.achievementsNote || "Aktif di Agenda Sekolah"}
                </p>
              </div>
            </div>

            {/* Full Description */}
            <div className="mt-7">
              <RichContentRenderer content={item.description} />
            </div>

            {/* Objectives & Routine Activities */}
            {((item.objectives && item.objectives.length > 0) ||
              (item.activities && item.activities.length > 0)) && (
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-100 pt-8 md:grid-cols-2">
                {item.objectives && item.objectives.length > 0 && (
                  <div className="rounded-2xl border border-slate-200/80 bg-[#fafaf9] p-5">
                    <h2 className="font-display text-sm font-bold tracking-wide text-slate-900 uppercase">
                      Fokus Pembinaan
                    </h2>
                    <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
                      {item.objectives.map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007cc3]" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.activities && item.activities.length > 0 && (
                  <div className="rounded-2xl border border-slate-200/80 bg-[#fafaf9] p-5">
                    <h2 className="font-display text-sm font-bold tracking-wide text-slate-900 uppercase">
                      Agenda &amp; Kegiatan Rutin
                    </h2>
                    <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
                      {item.activities.map((act, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0b2340] text-[10px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {/* Extra Gallery Images if > 1 */}
            {galleryPhotos.length > 1 && (
              <div className="mt-8 border-t border-slate-100 pt-8">
                <h2 className="font-display text-sm font-bold tracking-wide text-slate-900 uppercase">
                  Dokumentasi Kegiatan
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {galleryPhotos.map((imgSrc, idx) => (
                    <div
                      key={`${imgSrc}-${idx}`}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                    >
                      <img
                        src={resolveMediaUrl(imgSrc)}
                        alt={`${item.title} dokumentasi ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Join CTA Box */}
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl bg-[#0b2340] p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                  Pendaftaran Anggota Baru
                </p>
                <p className="font-display mt-1 text-lg font-bold">
                  Tertarik bergabung dengan {item.title}?
                </p>
                <p className="mt-0.5 text-xs text-white/75">
                  Hubungi pembina atau sekretariat kesiswaan untuk informasi pendaftaran.
                </p>
              </div>
              <Link
                href="/kontak"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-[#0b2340] transition hover:bg-sky-50"
              >
                <span>Gabung Kegiatan</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <EditorialBackButton
                href={backHref}
                label="Kembali ke Ekstrakurikuler"
              />
              <ShareBar
                title={`${item.title} - Ekstrakurikuler SMK Marhas Margahayu`}
                path={`/ekstrakurikuler/${item.slug}`}
              />
            </div>
          </article>

          {/* Right Sidebar: Sibling Extracurriculars */}
          <aside
            aria-label="Ekstrakurikuler Lainnya"
            className="lg:col-span-4"
          >
            <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    Minat &amp; Bakat
                  </p>
                  <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                    Ekstrakurikuler Lainnya
                  </h2>
                </div>
                <Link
                  href={backHref}
                  prefetch={false}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                >
                  Lihat Semua
                </Link>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {related.map((rec) => (
                  <Link
                    key={rec.slug}
                    href={`/ekstrakurikuler/${rec.slug}?from=ekstrakurikuler`}
                    prefetch={false}
                    className="group flex items-start gap-3.5 py-4 first:pt-1 last:pb-1"
                  >
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={resolveMediaUrl(rec.imageUrl)}
                        alt={rec.title}
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10.5px] font-bold tracking-wide text-[#007cc3] uppercase">
                        {rec.category}
                      </span>
                      <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline">
                        {rec.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {rec.schedule}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function EkstrakurikulerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fafaf9] text-xs text-slate-500">
          Memuat rincian ekstrakurikuler...
        </div>
      }
    >
      <EkstrakurikulerDetailContent
        paramsPromise={params}
        searchParamsPromise={searchParams}
      />
    </Suspense>
  );
}
