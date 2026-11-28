"use client";

import { Play, Video } from "lucide-react";
import Image from "next/image";

import { EmptyState } from "@/components/ui/EmptyState";
import { useTrailer } from "@/hooks/useTrailer";
import { formatShortDate } from "@/lib/formatters";
import { getYouTubeThumbnail } from "@/lib/image";
import { fmt } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

export interface VideoSummary {
  key: string;
  name: string;
  type: string;
  official: boolean;
  publishedAt: string;
}

function VideoThumb({ video, large = false }: { video: VideoSummary; large?: boolean }) {
  const { openTrailer } = useTrailer();
  const { locale, dict } = useI18n();
  return (
    <button
      type="button"
      onClick={() => openTrailer({ title: video.name, videoKey: video.key })}
      className="group block w-full text-left"
      aria-label={fmt(dict.detail.playVideo, { name: video.name })}
    >
      <div className="relative aspect-video overflow-hidden rounded-lg bg-surface ring-1 ring-white/5">
        <Image
          src={getYouTubeThumbnail(video.key)}
          alt=""
          fill
          unoptimized
          sizes={
            large ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 640px) 100vw, 33vw"
          }
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/10" />
        <span
          className={cn(
            "absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white ring-2 ring-white/80 transition-transform group-hover:scale-110 group-hover:bg-primary",
            large ? "h-16 w-16" : "h-12 w-12",
          )}
        >
          <Play
            className={cn("fill-current", large ? "ml-1 h-7 w-7" : "ml-0.5 h-5 w-5")}
            aria-hidden="true"
          />
        </span>
      </div>
      <p
        className={cn(
          "mt-2 line-clamp-2 font-medium text-white",
          large ? "text-base" : "text-sm",
        )}
      >
        {video.name}
      </p>
      <p className="text-xs text-muted" suppressHydrationWarning>
        {video.type}
        {video.official && ` · ${dict.detail.official}`}
        {video.publishedAt && ` · ${formatShortDate(video.publishedAt, locale)}`}
      </p>
    </button>
  );
}

/** Featured trailer thumbnail (opens the trailer modal). */
export function TrailerPreview({ video }: { video: VideoSummary | null }) {
  const { dict } = useI18n();
  if (!video) {
    return <EmptyState compact icon={Video} title={dict.detail.trailerUnavailable} />;
  }
  return (
    <div className="max-w-3xl">
      <VideoThumb video={video} large />
    </div>
  );
}

export function VideoGrid({
  videos,
  emptyTitle,
}: {
  videos: VideoSummary[];
  emptyTitle?: string;
}) {
  const { dict } = useI18n();
  if (videos.length === 0) {
    return <EmptyState compact icon={Video} title={emptyTitle ?? dict.detail.noVideos} />;
  }
  return (
    <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
      {videos.map((video) => (
        <li key={video.key}>
          <VideoThumb video={video} />
        </li>
      ))}
    </ul>
  );
}
