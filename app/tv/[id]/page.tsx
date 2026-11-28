import type { Metadata } from "next";
import { ExternalLink, Tv } from "lucide-react";
import { notFound } from "next/navigation";

import { CastCarousel } from "@/components/media/CastCarousel";
import { CastGrid, CrewList } from "@/components/media/CastGrid";
import { DetailSection, FactGrid } from "@/components/media/DetailSection";
import { ExternalLinks } from "@/components/media/ExternalLinks";
import { ImageGallery } from "@/components/media/ImageGallery";
import { InfoSidebar } from "@/components/media/InfoSidebar";
import { MediaGrid } from "@/components/media/MediaGrid";
import { ReviewList } from "@/components/media/ReviewList";
import { SeasonList, type SeasonSummaryItem } from "@/components/media/SeasonList";
import { SectionError } from "@/components/media/SectionError";
import { TrackRecentlyViewed } from "@/components/media/TrackRecentlyViewed";
import { TVHero } from "@/components/media/TVHero";
import { TrailerPreview, VideoGrid } from "@/components/media/VideoGrid";
import { WatchProviders } from "@/components/media/WatchProviders";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { pickTVRating, pickWatchProviders } from "@/lib/availability";
import { groupCrew, sortCast } from "@/lib/credits";
import {
  jsonLd,
  parseRouteId,
  toGalleryImages,
  toReviewSummaries,
  toVideoSummaries,
} from "@/lib/detail";
import { formatDate, formatLanguage, formatRuntime } from "@/lib/formatters";
import { CONTENT_REGIONS, localizePath } from "@/lib/i18n/config";
import { fmt, formatNumber } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { buildImageUrl } from "@/lib/image";
import { toMediaItems } from "@/lib/normalize";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import { popularIds } from "@/lib/static-params";
import {
  dataOrNull,
  expectData,
  getTVContentRatings,
  getTVCredits,
  getTVDetails,
  getTVExternalIds,
  getTVImages,
  getTVKeywords,
  getTVReviews,
  getTVSimilar,
  getTVVideos,
  getTVWatchProviders,
} from "@/lib/tmdb";
import { getYear } from "@/lib/utils";
import type { TVDetails } from "@/types/tv";

/** The most popular shows are prerendered at build time; others are generated on first visit. */
export function generateStaticParams() {
  return popularIds("tv");
}

export async function generateMetadata({
  params,
}: PageProps<"/tv/[id]">): Promise<Metadata> {
  const [{ locale, dict }, { id: rawId }] = await Promise.all([getI18n(), params]);
  const id = parseRouteId(rawId);
  if (!id) return { title: dict.meta.tvNotFound };

  const result = await getTVDetails(id, locale);
  if (!result.ok) {
    return {
      title:
        result.error.code === "not_found" ? dict.meta.tvNotFound : dict.common.tvSeries,
    };
  }

  const show = result.data;
  return buildPageMetadata({
    title: show.name,
    description: show.overview || dict.meta.siteDescription,
    path: `/tv/${show.id}`,
    locale,
    image:
      buildImageUrl(show.backdrop_path, "w1280") ??
      buildImageUrl(show.poster_path, "w780"),
    imageAlt: show.name,
  });
}

function toSeasonItems(show: TVDetails): SeasonSummaryItem[] {
  const seasons = (show.seasons ?? []).map((season) => ({
    seasonNumber: season.season_number,
    name: season.name,
    overview: season.overview ?? "",
    posterPath: season.poster_path ?? show.poster_path,
    episodeCount: season.episode_count ?? 0,
    airDate: season.air_date ?? null,
    rating: season.vote_average ?? 0,
  }));
  // Regular seasons first, "Specials" (season 0) last.
  return [
    ...seasons
      .filter((season) => season.seasonNumber > 0)
      .sort((a, b) => a.seasonNumber - b.seasonNumber),
    ...seasons.filter((season) => season.seasonNumber === 0),
  ];
}

export default async function TVPage({ params }: PageProps<"/tv/[id]">) {
  const [{ locale, dict }, { id: rawId }] = await Promise.all([getI18n(), params]);
  const id = parseRouteId(rawId);
  if (!id) notFound();
  const t = dict.detail;

  const show = expectData(await getTVDetails(id, locale));

  const [
    creditsResult,
    videosResult,
    imagesResult,
    reviewsResult,
    similarResult,
    externalResult,
    keywordsResult,
    providersResult,
    ratingsResult,
  ] = await Promise.all([
    getTVCredits(id, locale),
    getTVVideos(id, locale),
    getTVImages(id, locale),
    getTVReviews(id),
    getTVSimilar(id, locale),
    getTVExternalIds(id),
    getTVKeywords(id),
    getTVWatchProviders(id),
    getTVContentRatings(id),
  ]);

  const credits = dataOrNull(creditsResult);
  const videos = toVideoSummaries(dataOrNull(videosResult)?.results ?? []);
  const trailer = videos[0] ?? null;
  const images = dataOrNull(imagesResult);
  const reviews = dataOrNull(reviewsResult);
  const similar = toMediaItems(dataOrNull(similarResult)?.results ?? [], "tv");
  const externalIds = dataOrNull(externalResult);
  const keywords = dataOrNull(keywordsResult)?.results ?? [];
  const watch = pickWatchProviders(dataOrNull(providersResult), CONTENT_REGIONS[locale]);
  const certification = pickTVRating(dataOrNull(ratingsResult), CONTENT_REGIONS[locale]);

  const cast = sortCast(credits?.cast ?? []);
  const crewGroups = groupCrew(credits?.crew ?? []).map((group) => ({
    title: t.crewGroups[group.key],
    members: group.members,
  }));
  const seasons = toSeasonItems(show);
  const reviewItems = toReviewSummaries(reviews?.results ?? []);
  const runtime = show.episode_run_time?.[0] ?? show.last_episode_to_air?.runtime ?? null;
  const nextEpisode = show.next_episode_to_air;

  const overviewTab = (
    <div className="space-y-10">
      <DetailSection title={t.synopsis}>
        <p className="max-w-4xl text-base leading-relaxed text-white/85">
          {show.overview || t.noSynopsisTv}
        </p>
      </DetailSection>
      <DetailSection title={t.trailer}>
        <TrailerPreview video={trailer} />
      </DetailSection>
      <DetailSection title={t.details}>
        <FactGrid
          facts={[
            { label: t.firstAirDate, value: formatDate(show.first_air_date, locale) },
            { label: t.lastAirDate, value: formatDate(show.last_air_date, locale) },
            {
              label: t.seasonsCount,
              value: show.number_of_seasons
                ? formatNumber(show.number_of_seasons, locale)
                : null,
            },
            {
              label: t.episodes,
              value: show.number_of_episodes
                ? formatNumber(show.number_of_episodes, locale)
                : null,
            },
            { label: t.episodeRuntime, value: formatRuntime(runtime, locale) },
            {
              label: t.genres,
              value: show.genres.length ? (
                <span className="flex flex-wrap gap-2">
                  {show.genres.map((genre) => (
                    <Badge key={genre.id} href={`/genre/tv/${genre.id}`}>
                      {genre.name}
                    </Badge>
                  ))}
                </span>
              ) : null,
            },
            {
              label: t.nextEpisode,
              value: nextEpisode
                ? `S${nextEpisode.season_number}E${nextEpisode.episode_number} · ${formatDate(nextEpisode.air_date, locale)}`
                : null,
            },
            {
              label: t.spokenLanguages,
              value: show.spoken_languages
                .map(
                  (language) =>
                    formatLanguage(language.iso_639_1, locale) || language.english_name,
                )
                .join(", "),
            },
          ]}
        />
      </DetailSection>
      {cast.length > 0 && (
        <DetailSection title={t.seriesCast}>
          <CastCarousel
            label={t.seriesCast}
            people={cast.slice(0, 15).map((member) => ({
              key: member.credit_id,
              id: member.id,
              name: member.name,
              profilePath: member.profile_path,
              role: member.character,
            }))}
          />
        </DetailSection>
      )}
    </div>
  );

  const castTab = credits ? (
    <div className="space-y-10">
      <DetailSection title={fmt(t.cast, { count: cast.length })}>
        <CastGrid cast={cast} emptyLabel={t.noCast} />
      </DetailSection>
      <DetailSection title={t.crew}>
        <CrewList groups={crewGroups} emptyLabel={t.noCrew} />
      </DetailSection>
    </div>
  ) : (
    <SectionError what="castCrew" />
  );

  const mediaTab = (
    <div className="space-y-10">
      <DetailSection title={t.videos}>
        {videosResult.ok ? <VideoGrid videos={videos} /> : <SectionError what="videos" />}
      </DetailSection>
      {imagesResult.ok ? (
        <ImageGallery
          title={show.name}
          sections={[
            {
              title: t.posters,
              kind: "poster",
              images: toGalleryImages(images?.posters),
            },
            {
              title: t.backdrops,
              kind: "backdrop",
              images: toGalleryImages(images?.backdrops),
            },
          ]}
        />
      ) : (
        <SectionError what="images" />
      )}
    </div>
  );

  const reviewsTab = reviewsResult.ok ? (
    <div className="space-y-4">
      <ReviewList reviews={reviewItems} />
      {reviews && reviews.total_results > reviewItems.length && (
        <a
          href={`https://www.themoviedb.org/tv/${show.id}/reviews`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-white"
        >
          {fmt(t.readAllReviews, { count: reviews.total_results })}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  ) : (
    <SectionError what="reviews" />
  );

  const similarTab = !similarResult.ok ? (
    <SectionError what="similarTv" />
  ) : similar.length > 0 ? (
    <MediaGrid items={similar} />
  ) : (
    <EmptyState compact icon={Tv} title={t.noSimilarTv} />
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: show.name,
    url: `${getSiteUrl()}${localizePath(`/tv/${show.id}`, locale)}`,
    description: show.overview || undefined,
    startDate: show.first_air_date || undefined,
    numberOfSeasons: show.number_of_seasons || undefined,
    numberOfEpisodes: show.number_of_episodes || undefined,
    image: buildImageUrl(show.poster_path, "w780") ?? undefined,
    genre: show.genres.map((genre) => genre.name),
    inLanguage: locale,
    ...(certification && { contentRating: certification }),
    ...(show.vote_count > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: show.vote_average.toFixed(1),
        bestRating: "10",
        ratingCount: show.vote_count,
      },
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <TrackRecentlyViewed
        item={{
          id: show.id,
          mediaType: "tv",
          title: show.name,
          posterPath: show.poster_path,
          rating: show.vote_average,
          year: getYear(show.first_air_date),
        }}
      />
      <TVHero
        show={show}
        trailerKey={trailer?.key ?? null}
        certification={certification}
      />

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 px-4 pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-12">
        <Tabs
          label={t.tabs.label}
          className="min-w-0"
          tabs={[
            { id: "overview", label: t.tabs.overview, content: overviewTab },
            { id: "cast", label: t.tabs.cast, count: cast.length, content: castTab },
            {
              id: "seasons",
              label: t.tabs.seasons,
              count: seasons.length,
              content: <SeasonList tvId={show.id} seasons={seasons} />,
            },
            { id: "media", label: t.tabs.media, content: mediaTab },
            {
              id: "reviews",
              label: t.tabs.reviews,
              count: reviews?.total_results,
              content: reviewsTab,
            },
            { id: "similar", label: t.tabs.similarTv, content: similarTab },
          ]}
        />
        <InfoSidebar
          mediaType="tv"
          links={<ExternalLinks ids={externalIds} homepage={show.homepage} />}
          facts={[
            { label: t.status, value: dict.status[show.status] ?? show.status },
            { label: t.type, value: dict.status[show.type] ?? show.type },
            { label: t.ageRating, value: certification },
            {
              label: t.originalName,
              value: show.original_name !== show.name ? show.original_name : null,
            },
            {
              label: t.originalLanguage,
              value: formatLanguage(show.original_language, locale),
            },
            { label: t.firstAirDate, value: formatDate(show.first_air_date, locale) },
            { label: t.lastAirDate, value: formatDate(show.last_air_date, locale) },
            {
              label: t.seasonsEpisodes,
              value: `${show.number_of_seasons ?? 0} / ${show.number_of_episodes ?? 0}`,
            },
            { label: t.episodeRuntime, value: formatRuntime(runtime, locale) },
          ]}
          companies={show.networks}
          companiesLabel={t.networks}
          keywords={keywords}
        >
          <WatchProviders summary={watch} />
        </InfoSidebar>
      </div>
    </>
  );
}
