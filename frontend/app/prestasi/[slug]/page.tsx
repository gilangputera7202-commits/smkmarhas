import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdaptiveCoverImage from "@/components/AdaptiveCoverImage";
import EditorialBackButton from "@/components/EditorialBackButton";
import Navbar from "@/components/Navbar";
import RichContentRenderer from "@/components/RichContentRenderer";
import ShareBar from "@/components/ShareBar";
import { resolveMediaUrl } from "@/lib/api";
import {
  appendFromQuery,
  buildBackHref,
  pickRelatedItems,
} from "@/lib/editorial-utils";
import { serverFetch } from "@/lib/server-api";

interface AchievementDetail {
  id: string;
  slug: string;
  title: string;
  rankTitle: string;
  level: string;
  year: number;
  competitionName: string;
  organizer: string;
  studentNames: string;
  category: string;
  description: string;
  imageUrl: string | null;
  certificateUrl: string | null;
  program?: {
    slug: string;
    name: string;
    shortName: string;
    code: string;
  } | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await serverFetch<AchievementDetail>(
    `/public/achievements/${slug}`,
  );
  if (!item) return { title: "Prestasi Siswa" };
  const ogImg = item.imageUrl ? resolveMediaUrl(item.imageUrl) : undefined;
  return {
    title: `${item.rankTitle} - ${item.title}`,
    description: `${item.studentNames} meraih ${item.rankTitle} pada ${item.competitionName} (${item.level} ${item.year}).`,
    openGraph: {
      type: "article",
      title: `${item.rankTitle} - ${item.title}`,
      description: item.description,
      images: ogImg ? [{ url: ogImg, alt: item.title }] : undefined,
    },
  };
}

async function AchievementDetailContent({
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
  const [item, allAchievements] = await Promise.all([
    serverFetch<AchievementDetail>(`/public/achievements/${slug}`),
    serverFetch<AchievementDetail[]>("/public/achievements"),
  ]);

  if (!item) {
    notFound();
  }

  const backHref = buildBackHref("/prestasi", from);
  const related = pickRelatedItems(
    allAchievements,
    item.slug,
    (row) => row.level === item.level || row.program?.slug === item.program?.slug,
    4,
  );

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1280px] px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        {/* Top Back Navigation & Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <EditorialBackButton
            href={backHref}
            label="Kembali ke Daftar Prestasi"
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
              Prestasi
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-900">{item.level}</span>
          </nav>
        </div>

        {/* Separated Hero Cover Image at Top (Auto zoom-out blur for portrait posters) */}
        {item.imageUrl && (
          <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-slate-100">
            <AdaptiveCoverImage
              src={resolveMediaUrl(item.imageUrl)}
              alt={item.title}
              priority
              className="h-[260px] w-full sm:h-[400px] lg:h-[480px]"
            />
          </div>
        )}

        {/* Two-Column Editorial Layout */}
        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <article className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] sm:p-10 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-900 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                {item.level} · {item.year}
              </span>
              <span className="rounded-md bg-[#fef3c7] px-3 py-1 text-[11px] font-bold text-[#92400e]">
                {item.program?.shortName || item.category}
              </span>
              {item.program && (
                <Link
                  href={`/jurusan/${item.program.slug}`}
                  prefetch={false}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Lihat Jurusan {item.program.code} &rarr;
                </Link>
              )}
            </div>

            <p className="font-display mt-5 text-sm font-bold tracking-wider text-amber-700 uppercase sm:text-base">
              {item.rankTitle}
            </p>
            <h1 className="font-display mt-1.5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {item.title}
            </h1>

            <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs sm:grid-cols-3">
              <div>
                <p className="font-semibold text-slate-400 uppercase">
                  Peraih Prestasi
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {item.studentNames}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-400 uppercase">
                  Ajang / Kompetisi
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {item.competitionName}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-400 uppercase">
                  Penyelenggara
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {item.organizer}
                </p>
              </div>
            </div>

            <div className="mt-7">
              <RichContentRenderer content={item.description} />
            </div>

            {item.certificateUrl && (
              <div className="mt-8">
                <a
                  href={resolveMediaUrl(item.certificateUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  Lihat Piagam / Sertifikat Resmi &rarr;
                </a>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <EditorialBackButton
                href={backHref}
                label="Kembali ke Prestasi"
              />
              <ShareBar
                title={`${item.rankTitle} - ${item.title} (SMK Marhas)`}
                path={`/prestasi/${item.slug}`}
              />
            </div>
          </article>

          {/* Right Sidebar: Related Achievements */}
          <aside
            aria-label="Rekomendasi Prestasi Lainnya"
            className="lg:col-span-4"
          >
            <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    Sorotan Lain
                  </p>
                  <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                    Prestasi Lainnya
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

              {related.length > 0 ? (
                <div className="mt-4 divide-y divide-slate-100">
                  {related.map((rec) => (
                    <Link
                      key={rec.slug}
                      href={appendFromQuery(`/prestasi/${rec.slug}`, from)}
                      prefetch={false}
                      className="group flex items-start gap-3.5 py-4 first:pt-1 last:pb-1"
                    >
                      {rec.imageUrl && (
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <img
                            src={resolveMediaUrl(rec.imageUrl)}
                            alt={rec.title}
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="text-[10.5px] font-bold tracking-wide text-amber-700 uppercase">
                          {rec.rankTitle}
                        </span>
                        <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline">
                          {rec.title}
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {rec.level} · {rec.year}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-xs text-slate-500">
                  Belum ada prestasi tambahan lainnya.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function PrestasiDetailPage({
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
          Memuat detail prestasi...
        </div>
      }
    >
      <AchievementDetailContent
        paramsPromise={params}
        searchParamsPromise={searchParams}
      />
    </Suspense>
  );
}
