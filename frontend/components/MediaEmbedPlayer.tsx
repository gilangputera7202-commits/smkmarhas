"use client";

import {
  Clapperboard,
  ExternalLink,
  Film,
  PlayCircle,
  Video,
} from "lucide-react";
import { resolveMediaUrl } from "@/lib/api";

export type MediaEmbedPlatform =
  | "INSTAGRAM"
  | "YOUTUBE"
  | "TIKTOK"
  | "VIDEO_UPLOAD";

export interface PublicMediaEmbedItem {
  id: string;
  title: string;
  platform: MediaEmbedPlatform;
  sourceUrl: string;
  caption?: string | null;
  thumbnailUrl?: string | null;
  targetPages?: string[];
  isActive?: boolean;
  sortOrder?: number;
}

export function detectEmbedDisplay(sourceUrl: string): {
  kind: "instagram" | "youtube" | "tiktok" | "video" | "unknown";
  iframeSrc?: string;
  videoSrc?: string;
  externalUrl?: string;
  isPortrait?: boolean;
} {
  const raw = (sourceUrl || "").trim();
  if (!raw) return { kind: "unknown" };

  if (raw.startsWith("/uploads/") || /\.(mp4|webm)(\?.*)?$/i.test(raw)) {
    return {
      kind: "video",
      videoSrc: resolveMediaUrl(raw),
      externalUrl: resolveMediaUrl(raw),
      isPortrait: false,
    };
  }

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();

    if (host.includes("instagram.com")) {
      const match = parsed.pathname.match(
        /^\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i,
      );
      if (match) {
        const typeSegment =
          match[1].toLowerCase() === "reels" ? "reel" : match[1].toLowerCase();
        const code = match[2];
        return {
          kind: "instagram",
          iframeSrc: `https://www.instagram.com/${typeSegment}/${code}/embed/captioned/`,
          externalUrl: `https://www.instagram.com/${typeSegment}/${code}/`,
          isPortrait: true,
        };
      }
    }

    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      let videoId = "";
      if (host.includes("youtu.be")) {
        videoId = parsed.pathname.replace(/^\//, "").split("/")[0] || "";
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/")[2] || "";
      } else {
        videoId = parsed.searchParams.get("v") || "";
      }
      if (videoId) {
        return {
          kind: "youtube",
          iframeSrc: `https://www.youtube-nocookie.com/embed/${videoId}`,
          externalUrl: `https://www.youtube.com/watch?v=${videoId}`,
          isPortrait: parsed.pathname.startsWith("/shorts/"),
        };
      }
    }

    if (host.includes("tiktok.com")) {
      const videoMatch = parsed.pathname.match(/\/video\/(\d+)/);
      if (videoMatch?.[1]) {
        return {
          kind: "tiktok",
          iframeSrc: `https://www.tiktok.com/embed/v2/${videoMatch[1]}`,
          externalUrl: raw,
          isPortrait: true,
        };
      }
      return {
        kind: "tiktok",
        externalUrl: raw,
        isPortrait: true,
      };
    }
  } catch {
    return { kind: "unknown" };
  }

  return { kind: "unknown", externalUrl: raw };
}

export function getPlatformBadgeMeta(platform: MediaEmbedPlatform) {
  switch (platform) {
    case "INSTAGRAM":
      return {
        label: "Instagram",
        icon: Clapperboard,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "YOUTUBE":
      return {
        label: "YouTube",
        icon: PlayCircle,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "TIKTOK":
      return {
        label: "TikTok",
        icon: Film,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "VIDEO_UPLOAD":
    default:
      return {
        label: "Video Sekolah",
        icon: Video,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
  }
}

interface MediaEmbedPlayerProps {
  sourceUrl: string;
  title?: string;
  caption?: string | null;
  thumbnailUrl?: string | null;
  compact?: boolean;
  /** Kept for compatibility; plain embeds mount lazily inside viewport */
  deferIframe?: boolean;
  className?: string;
}

export default function MediaEmbedPlayer({
  sourceUrl,
  title = "Konten Media SMK Marhas",
  caption,
  thumbnailUrl,
  compact = false,
  className = "",
}: MediaEmbedPlayerProps) {
  const info = detectEmbedDisplay(sourceUrl);

  if (info.kind === "video" && info.videoSrc) {
    return (
      <div
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-black ${className}`}
      >
        <video
          src={info.videoSrc}
          controls
          playsInline
          preload="metadata"
          poster={thumbnailUrl ? resolveMediaUrl(thumbnailUrl) : undefined}
          className={`w-full bg-black ${compact ? "max-h-[420px]" : "max-h-[640px]"}`}
        >
          Peramban Anda tidak mendukung pemutaran video HTML5.
        </video>
        {caption && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
            {caption}
          </div>
        )}
      </div>
    );
  }

  if (info.kind === "instagram" && info.iframeSrc) {
    return (
      <div
        className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}
      >
        <div
          className={`relative w-full bg-white ${
            compact ? "h-[520px]" : "h-[640px] sm:h-[700px]"
          }`}
        >
          <iframe
            src={info.iframeSrc}
            title={title}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; unload"
            allowFullScreen
            className="h-full w-full border-0 bg-white"
          />
        </div>
        {info.externalUrl && (
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-white px-4 py-2.5 text-xs">
            <span className="truncate text-slate-500">Instagram Embed</span>
            <a
              href={info.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-700 transition hover:text-slate-950 hover:underline"
            >
              Buka di Instagram
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    );
  }

  if (info.kind === "youtube" && info.iframeSrc) {
    return (
      <div
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}
      >
        <div
          className={`relative w-full bg-black ${
            info.isPortrait
              ? compact
                ? "h-[520px]"
                : "h-[640px] sm:h-[700px]"
              : "aspect-video"
          }`}
        >
          <iframe
            src={info.iframeSrc}
            title={title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; unload"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
        {info.externalUrl && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-2.5 text-xs">
            <span className="text-slate-500">YouTube</span>
            <a
              href={info.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-slate-700 transition hover:text-slate-950 hover:underline"
            >
              Buka di YouTube
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    );
  }

  if (info.kind === "tiktok" && info.iframeSrc) {
    return (
      <div
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}
      >
        <div
          className={`relative w-full bg-white ${
            compact ? "h-[520px]" : "h-[640px] sm:h-[700px]"
          }`}
        >
          <iframe
            src={info.iframeSrc}
            title={title}
            loading="lazy"
            allow="unload"
            allowFullScreen
            className="h-full w-full border-0 bg-white"
          />
        </div>
      </div>
    );
  }

  if (info.externalUrl) {
    return (
      <div
        className={`flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs ${className}`}
      >
        <div className="min-w-0">
          <p className="font-semibold text-slate-800">{title}</p>
          <p className="mt-0.5 truncate text-slate-500">{info.externalUrl}</p>
        </div>
        <a
          href={info.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-semibold text-slate-800 hover:bg-slate-50"
        >
          Buka Tautan
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return null;
}
