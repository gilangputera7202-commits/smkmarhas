import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdaptiveCoverImage from "@/components/AdaptiveCoverImage";
import EditorialBackButton from "@/components/EditorialBackButton";
import JsonLd from "@/components/JsonLd";
import MediaEmbedPlayer, {
  type PublicMediaEmbedItem,
} from "@/components/MediaEmbedPlayer";
import Navbar from "@/components/Navbar";
import RichContentRenderer from "@/components/RichContentRenderer";
import ShareBar from "@/components/ShareBar";
import { resolveMediaUrl } from "@/lib/api";
import {
  appendFromQuery,
  buildBackHref,
  formatEditorialDate,
  pickRelatedItems,
} from "@/lib/editorial-utils";
import { serverFetch } from "@/lib/server-api";

interface NewsDetail {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  authorName: string;
  authorRole: string;
  readTime: string;
  viewsCount: number;
  videoUrl?: string | null;
  embedUrl?: string | null;
  mediaEmbed?: PublicMediaEmbedItem | null;
  publishedAt: string;
  updatedAt: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await serverFetch<NewsDetail>(`/public/news/${slug}`);
  if (!article) {
    return { title: "Berita Sekolah" };
  }
  const ogImg = resolveMediaUrl(article.imageUrl);
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      images: ogImg ? [{ url: ogImg, alt: article.title }] : undefined,
    },
  };
}

async function NewsDetailContent({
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
  const [article, allNews] = await Promise.all([
    serverFetch<NewsDetail>(`/public/news/${slug}`),
    serverFetch<NewsDetail[]>("/public/news"),
  ]);

  if (!article) {
    notFound();
  }

  const backHref = buildBackHref("/berita", from);
  const related = pickRelatedItems(
    allNews,
    article.slug,
    (item) => item.category === article.category,
    5,
  );
  const formattedDate = formatEditorialDate(article.publishedAt);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar variant="light" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: article.title,
          description: article.excerpt,
          image: [resolveMediaUrl(article.imageUrl)],
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          author: {
            "@type": "Person",
            name: article.authorName,
          },
          publisher: {
            "@type": "Organization",
            name: "SMK Marhas Margahayu",
          },
        }}
      />

      <main className="mx-auto max-w-[1280px] px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        {/* Top Navigation Bar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <EditorialBackButton
            href={backHref}
            label="Kembali ke Semua Berita"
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
              Berita Sekolah
            </Link>
            <span>/</span>
            <span className="truncate font-semibold text-slate-900">
              {article.category}
            </span>
          </nav>
        </div>

        {/* Separated Hero Cover Image at Top (Auto zoom-out blur for portrait posters) */}
        {article.imageUrl && (
          <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-slate-100">
            <AdaptiveCoverImage
              src={resolveMediaUrl(article.imageUrl)}
              alt={article.title}
              priority
              className="h-[260px] w-full sm:h-[400px] lg:h-[480px]"
            />
          </div>
        )}

        {/* Two-Column Editorial Layout: Main Story Left (8 cols), Related Sidebar Right (4 cols) */}
        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <article className="lg:col-span-8">
            <span className="inline-flex rounded-md bg-slate-900 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
              {article.category}
            </span>

            <h1 className="font-display mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.45rem]">
              {article.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-slate-100 py-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                <span className="font-bold text-slate-900">
                  {article.authorName}
                </span>
                <span>&bull;</span>
                <span>{article.authorRole}</span>
                <span>&bull;</span>
                <span>{formattedDate}</span>
                <span>&bull;</span>
                <span>{article.readTime}</span>
                <span>&bull;</span>
                <span>
                  {(article.viewsCount + 1).toLocaleString("id-ID")} dibaca
                </span>
              </div>

              <ShareBar title={article.title} path={`/berita/${article.slug}`} />
            </div>

            <p className="mt-7 rounded-2xl border-l-4 border-slate-900 bg-slate-50 px-5 py-4 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
              {article.excerpt}
            </p>

            <div className="mt-7">
              <RichContentRenderer content={article.content} />
            </div>

            {(article.videoUrl || article.mediaEmbed?.sourceUrl || article.embedUrl) && (
              <section
                aria-label="Video dan Media Pendukung"
                className="mt-9 space-y-5 border-t border-slate-200 pt-7"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                    Dokumentasi Video &amp; Embed
                  </p>
                  <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                    {article.mediaEmbed?.title || "Cuplikan Video & Media Sosial"}
                  </h2>
                </div>

                {article.videoUrl && (
                  <MediaEmbedPlayer
                    sourceUrl={article.videoUrl}
                    title={`Video - ${article.title}`}
                  />
                )}

                {(article.mediaEmbed?.sourceUrl || article.embedUrl) && (
                  <div className="mx-auto max-w-[480px]">
                    <MediaEmbedPlayer
                      sourceUrl={
                        article.mediaEmbed?.sourceUrl || article.embedUrl || ""
                      }
                      title={article.mediaEmbed?.title || article.title}
                      caption={article.mediaEmbed?.caption}
                    />
                  </div>
                )}
              </section>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
              <EditorialBackButton
                href={backHref}
                label="Kembali ke Semua Berita"
              />
              <ShareBar title={article.title} path={`/berita/${article.slug}`} />
            </div>
          </article>

          {/* Right Column: Recommendations Sidebar (Stacks Below Article on Mobile) */}
          <aside
            aria-label="Rekomendasi Berita Lainnya"
            className="lg:col-span-4"
          >
            <div className="rounded-[26px] border border-slate-200 bg-[#fafaf9] p-6 lg:sticky lg:top-28">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    Baca Selanjutnya
                  </p>
                  <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                    Berita Rekomendasi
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
                <div className="mt-4 divide-y divide-slate-200">
                  {related.map((item) => (
                    <Link
                      key={item.slug}
                      href={appendFromQuery(`/berita/${item.slug}`, from)}
                      prefetch={false}
                      className="group flex items-start gap-3.5 py-4 first:pt-1 last:pb-1"
                    >
                      {item.imageUrl && (
                        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                          <img
                            src={resolveMediaUrl(item.imageUrl)}
                            alt={item.title}
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="text-[10.5px] font-bold tracking-wider text-slate-500 uppercase">
                          {item.category}
                        </span>
                        <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:underline">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatEditorialDate(item.publishedAt, "short")} &bull;{" "}
                          {item.readTime}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-xs text-slate-500">
                  Belum ada rekomendasi berita lainnya.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function BeritaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-xs text-slate-500">
          Memuat berita...
        </div>
      }
    >
      <NewsDetailContent
        paramsPromise={params}
        searchParamsPromise={searchParams}
      />
    </Suspense>
  );
}
