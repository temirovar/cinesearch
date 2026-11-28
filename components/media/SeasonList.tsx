"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Clock, Tv } from "lucide-react";
import { useId, useState } from "react";

import { RatingBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { fetchSeason } from "@/lib/api-client";
import { formatDate, formatRuntime } from "@/lib/formatters";
import { describeApiError } from "@/lib/api-client";
import { fmt, plural } from "@/lib/i18n/format";
import { cn, getYear } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type { EpisodeItem } from "@/types/media";

export interface SeasonSummaryItem {
  seasonNumber: number;
  name: string;
  overview: string;
  posterPath: string | null;
  episodeCount: number;
  airDate: string | null;
  rating: number;
}

function EpisodeCard({ episode }: { episode: EpisodeItem }) {
  const { locale, dict } = useI18n();
  const t = dict.detail;
  const [expanded, setExpanded] = useState(false);
  const longOverview = episode.overview.length > 220;

  return (
    <article className="flex flex-col gap-3 rounded-lg bg-black/30 p-3 sm:flex-row sm:gap-4">
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-md bg-surface-elevated sm:w-56">
        <TmdbImage
          path={episode.stillPath}
          kind="still"
          maxSize="w780"
          alt={fmt(t.episodeStill, { number: episode.episodeNumber, name: episode.name })}
          fill
          sizes="(max-width: 640px) 100vw, 224px"
          className="object-cover"
        />
        <span className="absolute top-2 left-2 rounded bg-black/75 px-1.5 py-0.5 text-xs font-bold text-white">
          E{episode.episodeNumber}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-base font-semibold text-white">
          <span className="text-muted">{episode.episodeNumber}. </span>
          {episode.name || fmt(t.episode, { number: episode.episodeNumber })}
        </h4>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {episode.airDate && (
            <time dateTime={episode.airDate}>{formatDate(episode.airDate, locale)}</time>
          )}
          {episode.runtime ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatRuntime(episode.runtime, locale)}
            </span>
          ) : null}
          {episode.voteCount > 0 && <RatingBadge rating={episode.rating} />}
        </div>
        {episode.overview ? (
          <>
            <p
              className={cn(
                "mt-2 text-sm leading-relaxed text-white/80",
                !expanded && "line-clamp-3",
              )}
            >
              {episode.overview}
            </p>
            {longOverview && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
                className="mt-1 text-xs font-semibold text-white hover:underline"
              >
                {expanded ? dict.common.showLess : dict.common.readMore}
              </button>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-subtle">{t.noOverview}</p>
        )}
      </div>
    </article>
  );
}

function SeasonEpisodes({ tvId, seasonNumber }: { tvId: number; seasonNumber: number }) {
  const { locale, dict } = useI18n();
  const season = useQuery({
    queryKey: ["season", locale, tvId, seasonNumber],
    queryFn: ({ signal }) => fetchSeason(tvId, seasonNumber, locale, signal),
  });

  if (season.isPending) {
    return (
      <div className="space-y-3" role="status" aria-label={dict.detail.loadingEpisodes}>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-32 w-full" />
        ))}
      </div>
    );
  }
  if (season.isError) {
    return (
      <ErrorState
        compact
        title={dict.detail.episodesFailed}
        message={describeApiError(season.error, dict.errors.api, dict.errors.message)}
        onRetry={() => void season.refetch()}
      />
    );
  }
  if (season.data.episodes.length === 0) {
    return <EmptyState compact icon={Tv} title={dict.detail.noEpisodes} />;
  }
  return (
    <ol className="space-y-3">
      {season.data.episodes.map((episode) => (
        <li key={episode.id}>
          <EpisodeCard episode={episode} />
        </li>
      ))}
    </ol>
  );
}

/** TMDB's generic season names ("Season 2", "Specials") often stay in English; localize them. */
const GENERIC_SEASON_NAME = /^(season|сезон|fasl)\s*\d+$|^\d+-fasl$|^specials$/i;

function seasonLabel(season: SeasonSummaryItem, t: { season: string; specials: string }) {
  if (season.name && !GENERIC_SEASON_NAME.test(season.name.trim())) return season.name;
  return season.seasonNumber === 0
    ? t.specials
    : fmt(t.season, { number: season.seasonNumber });
}

function SeasonItem({ tvId, season }: { tvId: number; season: SeasonSummaryItem }) {
  const { locale, dict } = useI18n();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const year = getYear(season.airDate);

  return (
    <li className="overflow-hidden rounded-xl border border-border bg-surface">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center gap-4 p-3 text-left transition-colors hover:bg-white/5 sm:p-4"
        >
          <span className="relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded bg-surface-elevated sm:w-16">
            <TmdbImage
              path={season.posterPath}
              kind="poster"
              maxSize="w342"
              alt=""
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-white sm:text-lg">
              {seasonLabel(season, dict.detail)}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
              {year && <span>{year}</span>}
              <span>
                {plural(locale, season.episodeCount, dict.detail.episodesCount)}
              </span>
              {season.rating > 0 && <RatingBadge rating={season.rating} />}
            </span>
            {season.overview && (
              <span className="mt-1 hidden sm:block">
                <span className="line-clamp-2 text-sm text-white/70">
                  {season.overview}
                </span>
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "h-5 w-5 shrink-0 text-muted transition-transform",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>
      </h3>
      {open && (
        <div id={panelId} className="border-t border-border p-3 sm:p-4">
          <SeasonEpisodes tvId={tvId} seasonNumber={season.seasonNumber} />
        </div>
      )}
    </li>
  );
}

/** Seasons accordion; episodes are fetched from `/api/season` when a season is opened. */
export function SeasonList({
  tvId,
  seasons,
}: {
  tvId: number;
  seasons: SeasonSummaryItem[];
}) {
  const { dict } = useI18n();
  if (seasons.length === 0) {
    return <EmptyState compact icon={Tv} title={dict.detail.noSeasons} />;
  }
  return (
    <ul className="space-y-3">
      {seasons.map((season) => (
        <SeasonItem key={season.seasonNumber} tvId={tvId} season={season} />
      ))}
    </ul>
  );
}
