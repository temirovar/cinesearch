import type { ReactNode } from "react";

import { Badge, RatingBadge } from "@/components/ui/Badge";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { formatCompactNumber } from "@/lib/formatters";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import type { CardMedia } from "@/types/media";
import type { Genre } from "@/types/tmdb";

import { MediaActions } from "./MediaActions";

export interface HeroFact {
  label: string;
  value: ReactNode;
}

interface DetailHeroProps {
  media: CardMedia;
  backdropPath: string | null;
  tagline?: string | null;
  voteCount: number;
  /** Short meta items shown after the rating (year, runtime, seasons...). */
  meta: string[];
  genres: Genre[];
  overview: string;
  facts: HeroFact[];
  trailerKey: string | null;
  /** Age rating for the visitor's region ("PG-13", "16+"). */
  certification?: string | null;
}

/** Taglines sometimes arrive already quoted («…», "…"); avoid doubling the marks. */
function stripQuotes(text: string): string {
  return text
    .trim()
    .replace(/^[«"“„'‘]+|[»"”“'’]+$/g, "")
    .trim();
}

/** Shared hero for movie and TV detail pages. */
export async function DetailHero({
  media,
  backdropPath,
  tagline,
  voteCount,
  meta,
  genres,
  overview,
  facts,
  trailerKey,
  certification,
}: DetailHeroProps) {
  const { locale, dict } = await getI18n();
  const visibleFacts = facts.filter(
    (fact) => fact.value !== null && fact.value !== "" && fact.value !== undefined,
  );

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="detail-title">
      <div className="absolute inset-x-0 top-0 -z-10 h-[58vh] sm:h-[72vh] lg:h-full">
        <TmdbImage
          path={backdropPath}
          kind="backdrop"
          maxSize="original"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-top"
        />
        <div className="hero-gradient-x absolute inset-0" />
        <div className="hero-gradient-y absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="mx-auto max-w-[1600px] px-4 pt-[30vh] pb-6 sm:px-6 sm:pt-[34vh] lg:px-12 lg:pt-36 lg:pb-10">
        <div className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-5 sm:grid-cols-[11rem_1fr] sm:gap-x-8 lg:grid-cols-[16rem_1fr]">
          <div className="relative aspect-[2/3] self-end overflow-hidden rounded-lg shadow-modal ring-1 ring-white/10 lg:row-span-2 lg:self-start">
            <TmdbImage
              path={media.posterPath}
              kind="poster"
              maxSize="w780"
              alt={media.title}
              fill
              sizes="(max-width: 640px) 112px, (max-width: 1024px) 176px, 256px"
              className="object-cover"
            />
          </div>

          <div className="self-end">
            <h1
              id="detail-title"
              className="text-shadow text-[28px] leading-tight font-black tracking-tight text-white sm:text-[40px] lg:text-5xl"
            >
              {media.title}
              {media.year && (
                <span className="font-light text-white/70"> ({media.year})</span>
              )}
            </h1>
            {tagline && (
              <p className="mt-2 text-sm text-muted italic sm:text-base">
                &ldquo;{stripQuotes(tagline)}&rdquo;
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-white/90">
              {certification && (
                <span
                  className="rounded border border-white/50 px-1.5 py-px text-xs font-semibold text-white"
                  title={dict.detail.ageRating}
                >
                  <span className="sr-only">{dict.detail.ageRating}: </span>
                  {certification}
                </span>
              )}
              <RatingBadge rating={media.rating} size="md" />
              {voteCount > 0 && (
                <span className="text-muted">
                  {fmt(dict.common.votes, {
                    count: formatCompactNumber(voteCount, locale),
                  })}
                </span>
              )}
              {meta.filter(Boolean).map((item) => (
                <span key={item} className="flex items-center gap-3">
                  <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
            {genres.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {genres.map((genre) => (
                  <Badge
                    key={genre.id}
                    variant="outline"
                    href={`/genre/${media.mediaType}/${genre.id}`}
                  >
                    {genre.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="col-span-2 lg:col-span-1 lg:col-start-2">
            {overview && (
              <p className="max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
                {overview}
              </p>
            )}
            {visibleFacts.length > 0 && (
              <dl className="mt-5 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                {visibleFacts.map((fact) => (
                  <div key={fact.label} className="min-w-0">
                    <dt className="text-xs tracking-wide text-subtle uppercase">
                      {fact.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-white">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <MediaActions media={media} trailerKey={trailerKey} className="mt-6" />
          </div>
        </div>
      </div>
    </section>
  );
}
