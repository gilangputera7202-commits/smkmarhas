import { publicFetch } from "./api";
import type { SchoolSettingsData } from "./settings-context";

export interface HomeBundleFacility {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
}

export interface HomeBundleAchievement {
  id: string;
  slug: string;
  title: string;
  rankTitle: string;
  level: "KABUPATEN" | "PROVINSI" | "NASIONAL" | "INTERNASIONAL";
  year: number;
  competitionName: string;
  organizer: string;
  studentNames: string;
  category: string;
  description: string;
  imageUrl: string | null;
  program?: {
    slug: string;
    shortName: string;
    code: string;
  } | null;
}

export interface HomeBundlePartner {
  name: string;
  logoUrl: string;
  isWordmark: boolean;
  marqueeRow: number;
}

export interface HomeBundleTestimonial {
  id: string;
  headline: string;
  quote: string;
  authorName: string;
  authorRole: string;
  imageUrl: string;
  imageBg: string;
}

export interface HomeBundleFaq {
  question: string;
  answer: string;
}

export interface PublicHomeBundle {
  settings: Partial<Record<keyof SchoolSettingsData, Record<string, unknown>>>;
  featuredAchievements: HomeBundleAchievement[];
  facilities: HomeBundleFacility[];
  partners: HomeBundlePartner[];
  testimonials: HomeBundleTestimonial[];
  faqs: HomeBundleFaq[];
}

const HOME_CACHE_TTL_MS = 45_000;

let cachedBundle: PublicHomeBundle | null = null;
let cachedAt = 0;
let inFlightPromise: Promise<PublicHomeBundle | null> | null = null;

/**
 * Deduplicates and caches GET /public/home across all Homepage client sections
 * so mobile browsers execute 1 single HTTP request + cached payload instead of
 * 6 concurrent unbatched API requests during initial scroll.
 */
export function fetchHomeBundle(): Promise<PublicHomeBundle | null> {
  const now = Date.now();
  if (cachedBundle && now - cachedAt < HOME_CACHE_TTL_MS) {
    return Promise.resolve(cachedBundle);
  }
  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = publicFetch<PublicHomeBundle>("/public/home")
    .then((data) => {
      if (data) {
        cachedBundle = data;
        cachedAt = Date.now();
      }
      return data;
    })
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}
