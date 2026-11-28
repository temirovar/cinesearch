/**
 * Pure mappers used by the movie / TV / person detail pages.
 */

import type { GalleryImage } from "@/components/media/ImageGallery";
import type { ReviewSummary } from "@/components/media/ReviewList";
import type { VideoSummary } from "@/components/media/VideoGrid";
import { sortVideos } from "@/lib/normalize";
import { parseId } from "@/lib/validators";
import type { Review, TMDBImage, Video } from "@/types/tmdb";

/** Accepts "27205" and slugged ids such as "27205-inception". */
export function parseRouteId(value: string): number | null {
  const match = /^(\d+)(?:-[\w-]*)?$/.exec(value);
  return match ? parseId(match[1]) : null;
}

export function toVideoSummaries(videos: readonly Video[]): VideoSummary[] {
  return sortVideos(videos).map((video) => ({
    key: video.key,
    name: video.name,
    type: video.type,
    official: video.official,
    publishedAt: video.published_at ?? "",
  }));
}

export function toReviewSummaries(reviews: readonly Review[]): ReviewSummary[] {
  return reviews.map((review) => ({
    id: review.id,
    author:
      review.author_details?.name ||
      review.author ||
      review.author_details?.username ||
      "Anonymous",
    avatarPath: review.author_details?.avatar_path ?? null,
    rating: review.author_details?.rating ?? null,
    content: review.content ?? "",
    createdAt: review.created_at,
    url: review.url,
  }));
}

export function toGalleryImages(
  images: readonly TMDBImage[] | undefined,
  limit = 60,
): GalleryImage[] {
  return (images ?? [])
    .filter((image) => Boolean(image.file_path))
    .slice(0, limit)
    .map((image) => ({
      path: image.file_path,
      width: image.width,
      height: image.height,
    }));
}

/** Serialize JSON-LD safely for a <script> tag. */
export function jsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
