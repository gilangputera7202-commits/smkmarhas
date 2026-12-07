const ANNOUNCEMENT_COVER_MAP: Record<string, string> = {
  SPMB: "/images/hero-marhas-bg.webp",
  AKADEMIK: "/images/fasilitas-kampus.webp",
  BKK: "/images/tmo-hero-bg.webp",
  PRESTASI: "/images/samples/prestasi-lks-ai-nasional-2026.webp",
  UMUM: "/images/fasilitas-kampus.webp",
};

/** Returns a local campus image matching an announcement category. */
export function getAnnouncementCoverImage(category: string): string {
  return (
    ANNOUNCEMENT_COVER_MAP[category.toUpperCase()] ??
    "/images/hero-marhas-bg.webp"
  );
}

/** Formats an ISO timestamp in Indonesian editorial date format. */
export function formatEditorialDate(
  isoDate: string,
  month: "short" | "long" = "long",
): string {
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month,
    year: "numeric",
  });
}

/** Builds a clean query string containing only active non-default filter entries. */
export function buildFilterQuery(
  values: Record<string, string>,
  defaults: Record<string, string>,
): string {
  const sp = new URLSearchParams();
  for (const [key, val] of Object.entries(values)) {
    const trimmed = val.trim();
    if (trimmed && trimmed !== defaults[key]) {
      sp.set(key, trimmed);
    }
  }
  return sp.toString();
}

/** Attaches serialized list-filter state onto a detail link or back href. */
export function appendFromQuery(href: string, fromQuery?: string): string {
  if (!fromQuery) return href;
  return `${href}?from=${encodeURIComponent(fromQuery)}`;
}

/** Resolves a safe list back URL restoring preserved query parameters. */
export function buildBackHref(basePath: string, fromQuery?: string): string {
  if (!fromQuery) return basePath;
  const cleaned = fromQuery.replace(/^\?+/, "").trim();
  if (!cleaned || /^https?:/i.test(cleaned)) return basePath;
  return `${basePath}?${cleaned}`;
}

/** Picks up to `limit` related items excluding current slug, prioritizing matching items first. */
export function pickRelatedItems<T extends { slug: string }>(
  items: T[] | null | undefined,
  currentSlug: string,
  isSameGroup: (item: T) => boolean,
  limit = 4,
): T[] {
  const pool = (items || []).filter((item) => item.slug !== currentSlug);
  const prioritized = pool.filter(isSameGroup);
  const rest = pool.filter((item) => !isSameGroup(item));
  return [...prioritized, ...rest].slice(0, limit);
}

/** Strips HTML tags, figure blocks, and Markdown markers to produce clean plain text for cards. */
export function stripFormattingForExcerpt(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*\n]+?)\*\*/g, "$1")
    .replace(/__([^_\n]+?)__/g, "$1")
    .replace(/\*([^*\n]+?)\*/g, "$1")
    .replace(/`([^`\n]+?)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}
