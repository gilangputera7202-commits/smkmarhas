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
  formatEditorialDate,
  getAnnouncementCoverImage,
  pickRelatedItems,
} from "@/lib/editorial-utils";
import { serverFetch } from "@/lib/server-api";

interface AnnouncementDetail {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  priority: "NORMAL" | "IMPORTANT" | "URGENT";
  isPinned: boolean;
  imageUrl?: string | null;
  attachmentUrl: string | null;
  attachmentLabel: string | null;
  publishedAt: string;
  expiresAt: string | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await serverFetch<AnnouncementDetail>(
    `/public/announcements/${slug}`,
  );
  if (!item) return { title: "Pengumuman Resmi" };
  const ogImg =
    (item.imageUrl ? resolveMediaUrl(item.imageUrl) : "") ||
    getAnnouncementCoverImage(item.category);
  return {
    title: item.title,
    description: item.summary,
    openGraph: {
      type: "article",
      title: `${item.category} - ${item.title}`,
      description: item.summary,
      images: ogImg ? [{ url: ogImg, alt: item.title }] : undefined,
    },
  };
}

async function AnnouncementDetailContent({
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
  const [item, allAnnouncements] = await Promise.all([
    serverFetch<AnnouncementDetail>(`/public/announcements/${slug}`),
    serverFetch<AnnouncementDetail[]>("/public/announcements"),
  ]);

  if (!item) {
    notFound();
  }

  const backHref = buildBackHref("/pengumuman", from);
  const related = pickRelatedItems(
    allAnnouncements,
    item.slug,
    (row) => row.category === item.category,
    4,
  );
  const coverImage =
    (item.imageUrl ? resolveMediaUrl(item.imageUrl) : "") ||
    getAnnouncementCoverImage(item.category);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-[1280px] px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        {/* Top Back Navigation & Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <EditorialBackButton
            href={backHref}
            label="Kembali ke Papan Pengumuman"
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
              Pengumuman
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-900">{item.category}</span>
          </nav>
        </div>

        {/* Separated Cover Photo at Top (Auto zoom-out blur for portrait posters) */}
        <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-slate-100">
          <AdaptiveCoverImage
            src={coverImage}
            alt={`Ilustrasi Edaran ${item.category} - ${item.title}`}
            priority
            className="h-[260px] w-full sm:h-[380px] lg:h-[440px]"
          />
        </div>

        {/* Two-Column Editorial Layout: Content Left (8 cols), Related Recommendations Right (4 cols) */}
        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <article className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] sm:p-10 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-900 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                {item.category}
              </span>
              {item.priority === "URGENT" && (
                <span className="rounded-md border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-700">
                  MENDESAK / SEGERA
                </span>
              )}
              {item.priority === "IMPORTANT" && (
                <span className="rounded-md border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                  PENTING
                </span>
              )}
              {item.isPinned && (
                <span className="rounded-md bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-700">
                  Disematkan
                </span>
              )}
            </div>

            <h1 className="font-display mt-5 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {item.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-2.5">
                <span>
                  Diterbitkan{" "}
                  <strong className="font-semibold text-slate-900">
                    {formatEditorialDate(item.publishedAt)}
                  </strong>
                </span>
                {item.expiresAt && (
                  <>
                    <span>&bull;</span>
                    <span>
                      Berlaku hingga {formatEditorialDate(item.expiresAt)}
                    </span>
                  </>
                )}
              </div>
              <ShareBar
                title={`Pengumuman SMK Marhas: ${item.title}`}
                path={`/pengumuman/${item.slug}`}
              />
            </div>

            {/* Lead Summary */}
            <p className="mt-7 rounded-2xl border-l-4 border-slate-900 bg-slate-50 px-5 py-4 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
              {item.summary}
            </p>

            {/* Body */}
            <div className="mt-7">
              <RichContentRenderer content={item.content} />
            </div>

            {item.attachmentUrl && (
              <div className="mt-9 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Lampiran / Tautan Resmi Edaran
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {item.attachmentLabel || "Dokumen Pendukung Resmi SMK Marhas"}
                  </p>
                </div>
                <a
                  href={resolveMediaUrl(item.attachmentUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  Buka Lampiran &rarr;
                </a>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <EditorialBackButton
                href={backHref}
                label="Kembali ke Pengumuman"
              />
              <ShareBar
                title={`Pengumuman SMK Marhas: ${item.title}`}
                path={`/pengumuman/${item.slug}`}
              />
            </div>
          </article>

          {/* Right Sidebar (Sticky Desktop, Stacks Below Article on Mobile) */}
          <aside
            aria-label="Rekomendasi Pengumuman Lainnya"
            className="lg:col-span-4"
          >
            <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    Arsip Terkait
                  </p>
                  <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                    Pengumuman Lainnya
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
                      href={appendFromQuery(`/pengumuman/${rec.slug}`, from)}
                      prefetch={false}
                      className="group flex items-start gap-3.5 py-4 first:pt-1 last:pb-1"
                    >
                      <div className="h-14 w-18 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        <img
                          src={
                            (rec.imageUrl ? resolveMediaUrl(rec.imageUrl) : "") ||
                            getAnnouncementCoverImage(rec.category)
                          }
                          alt={rec.title}
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-600">
                            {rec.category}
                          </span>
                          <span className="text-slate-400">
                            {formatEditorialDate(rec.publishedAt, "short")}
                          </span>
                        </div>
                        <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline">
                          {rec.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-xs text-slate-500">
                  Belum ada pengumuman tambahan lainnya.
                </p>
              )}

              <div className="mt-5 border-t border-slate-100 pt-5">
                <Link
                  href="/kontak"
                  prefetch={false}
                  className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  Hubungi Layanan Informasi
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function PengumumanDetailPage({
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
          Memuat pengumuman...
        </div>
      }
    >
      <AnnouncementDetailContent
        paramsPromise={params}
        searchParamsPromise={searchParams}
      />
    </Suspense>
  );
}
