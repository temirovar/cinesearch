"use client";

import { ExternalLink, MessageSquare, Star } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { formatDate } from "@/lib/formatters";
import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";

export interface ReviewSummary {
  id: string;
  author: string;
  avatarPath: string | null;
  rating: number | null;
  content: string;
  createdAt: string;
  url: string;
}

const COLLAPSED_LENGTH = 600;

function Avatar({ name, path }: { name: string; path: string | null }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const className =
    "relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-surface-elevated";

  if (path?.startsWith("/http")) {
    // Legacy Gravatar URL stored with a leading slash.
    return (
      <span className={className}>
        <Image
          src={path.slice(1)}
          alt=""
          fill
          unoptimized
          sizes="44px"
          className="object-cover"
        />
      </span>
    );
  }
  if (path) {
    return (
      <span className={className}>
        <TmdbImage
          path={path}
          kind="profile"
          maxSize="w185"
          alt=""
          fill
          sizes="44px"
          className="object-cover"
        />
      </span>
    );
  }
  return (
    <span
      className={`${className} flex items-center justify-center text-lg font-bold text-white`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

function ReviewCard({ review }: { review: ReviewSummary }) {
  const { locale, dict } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const long = review.content.length > COLLAPSED_LENGTH;
  const text =
    expanded || !long
      ? review.content
      : `${review.content.slice(0, COLLAPSED_LENGTH).trimEnd()}…`;

  return (
    <article className="space-y-3 rounded-lg border border-border bg-surface p-4 sm:p-5">
      <header className="flex items-center gap-3">
        <Avatar name={review.author} path={review.avatarPath} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">{review.author}</p>
          <p className="text-xs text-muted">
            <time dateTime={review.createdAt} suppressHydrationWarning>
              {formatDate(review.createdAt, locale)}
            </time>
          </p>
        </div>
        {review.rating !== null && review.rating > 0 && (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white"
            title={fmt(dict.detail.ratedOutOf10, { rating: review.rating })}
          >
            <Star className="h-3.5 w-3.5 fill-rating text-rating" aria-hidden="true" />
            {review.rating}
            <span className="sr-only"> /10</span>
          </span>
        )}
      </header>
      <p className="text-sm leading-relaxed break-words whitespace-pre-line text-white/85">
        {text}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        {long && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="text-sm font-semibold text-white underline-offset-2 hover:underline"
          >
            {expanded ? dict.common.showLess : dict.common.readMore}
          </button>
        )}
        {review.url && (
          <a
            href={review.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-white"
          >
            {dict.detail.viewOnTmdb}{" "}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span className="sr-only">{dict.common.opensNewTab}</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function ReviewList({ reviews }: { reviews: ReviewSummary[] }) {
  const { dict } = useI18n();
  if (reviews.length === 0) {
    return (
      <EmptyState
        compact
        icon={MessageSquare}
        title={dict.detail.noReviews}
        description={dict.detail.noReviewsHint}
      />
    );
  }
  return (
    <ul className="space-y-4">
      {reviews.map((review) => (
        <li key={review.id}>
          <ReviewCard review={review} />
        </li>
      ))}
    </ul>
  );
}
