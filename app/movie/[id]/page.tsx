import type { Metadata } from "next";
import { ExternalLink, Film } from "lucide-react";
import { notFound } from "next/navigation";

import { CastCarousel } from "@/components/media/CastCarousel";
import { CastGrid, CrewList } from "@/components/media/CastGrid";
import { DetailSection, FactGrid } from "@/components/media/DetailSection";
import { ExternalLinks } from "@/components/media/ExternalLinks";
import { ImageGallery } from "@/components/media/ImageGallery";
import { InfoSidebar } from "@/components/media/InfoSidebar";
import { MediaGrid } from "@/components/media/MediaGrid";
import { MovieHero } from "@/components/media/MovieHero";
import { ReviewList } from "@/components/media/ReviewList";
import { SectionError } from "@/components/media/SectionError";
import { TrackRecentlyViewed } from "@/components/media/TrackRecentlyViewed";
import { TrailerPreview, VideoGrid } from "@/components/media/VideoGrid";
import { WatchProviders } from "@/components/media/WatchProviders";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import { pickMovieCertification, pickWatchProviders } from "@/lib/availability";
import { groupCrew, sortCast } from "@/lib/credits";
import {
  jsonLd,
  parseRouteId,
  toGalleryImages,
  toReviewSummaries,
  toVideoSummaries,
} from "@/lib/detail";
import {
  formatCurrency,
  formatDate,
  formatLanguage,
  formatRegion,
  formatRuntime,
} from "@/lib/formatters";
import { CONTENT_REGIONS, localizePath } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { buildImageUrl } from "@/lib/image";
import { toMediaItems } from "@/lib/normalize";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";
import { popularIds } from "@/lib/static-params";
import {
  dataOrNull,
  expectData,
  getMovieCredits,
  getMovieDetails,
  getMovieExternalIds,
  getMovieImages,
  getMovieKeywords,
  getMovieReleaseDates,
  getMovieReviews,
  getMovieSimilar,
  getMovieVideos,
  getMovieWatchProviders,
} from "@/lib/tmdb";
import { getYear } from "@/lib/utils";

/** The most popular movies are prerendered at build time; others are generated on first visit. */
export function generateStaticParams() {
  return popularIds("movie");
}

export async function generateMetadata({
  params,
}: PageProps<"/movie/[id]">): Promise<Metadata> {
  const [{ locale, dict }, { id: rawId }] = await Promise.all([getI18n(), params]);
  const id = parseRouteId(rawId);
  if (!id) return { title: dict.meta.movieNotFound };

  const result = await getMovieDetails(id, locale);
  if (!result.ok) {
    return {
      title:
        result.error.code === "not_found" ? dict.meta.movieNotFound : dict.common.movie,
    };
  }

  const movie = result.data;
  const year = getYear(movie.release_date);
  return buildPageMetadata({
    title: year ? `${movie.title} (${year})` : movie.title,
    description: movie.overview || dict.meta.siteDescription,
    path: `/movie/${movie.id}`,
    locale,
    image:
      buildImageUrl(movie.backdrop_path, "w1280") ??
      buildImageUrl(movie.poster_path, "w780"),
    imageAlt: movie.title,
  });
}

export default async function MoviePage({ params }: PageProps<"/movie/[id]">) {
  const [{ locale, dict }, { id: rawId }] = await Promise.all([getI18n(), params]);
  const id = parseRouteId(rawId);
  if (!id) notFound();
  const t = dict.detail;

  const movie = expectData(await getMovieDetails(id, locale));

  const [
    creditsResult,
    videosResult,
    imagesResult,
    reviewsResult,
    similarResult,
    keywordsResult,
    externalResult,
    providersResult,
    releaseDatesResult,
  ] = await Promise.all([
    getMovieCredits(id, locale),
    getMovieVideos(id, locale),
    getMovieImages(id, locale),
    getMovieReviews(id),
    getMovieSimilar(id, locale),
    getMovieKeywords(id),
    getMovieExternalIds(id),
    getMovieWatchProviders(id),
    getMovieReleaseDates(id),
  ]);

  const credits = dataOrNull(creditsResult);
  const videos = toVideoSummaries(dataOrNull(videosResult)?.results ?? []);
  const trailer = videos[0] ?? null;
  const images = dataOrNull(imagesResult);
  const reviews = dataOrNull(reviewsResult);
  const similar = toMediaItems(dataOrNull(similarResult)?.results ?? [], "movie");
  const keywords = dataOrNull(keywordsResult)?.keywords ?? [];
  const externalIds = dataOrNull(externalResult) ?? { imdb_id: movie.imdb_id };
  const watch = pickWatchProviders(dataOrNull(providersResult), CONTENT_REGIONS[locale]);
  const certification = pickMovieCertification(
    dataOrNull(releaseDatesResult),
    CONTENT_REGIONS[locale],
  );

  const cast = sortCast(credits?.cast ?? []);
  const crewGroups = groupCrew(credits?.crew ?? []).map((group) => ({
    title: t.crewGroups[group.key],
    members: group.members,
  }));
  const officialVideos = videos.filter((video) => video.official);
  const reviewItems = toReviewSummaries(reviews?.results ?? []);
  const year = getYear(movie.release_date);

  const overviewTab = (
    <div className="space-y-10">
      <DetailSection title={t.synopsis}>
        <p className="max-w-4xl text-base leading-relaxed text-white/85">
          {movie.overview || t.noSynopsisMovie}
        </p>
      </DetailSection>
      <DetailSection title={t.trailer}>
        <TrailerPreview video={trailer} />
      </DetailSection>
      {officialVideos.length > 1 && (
        <DetailSection title={t.officialVideos}>
          <VideoGrid videos={officialVideos.slice(0, 6)} />
        </DetailSection>
      )}
      <DetailSection title={t.details}>
        <FactGrid
          facts={[
            { label: t.releaseDate, value: formatDate(movie.release_date, locale) },
            { label: t.runtime, value: formatRuntime(movie.runtime, locale) },
            {
              label: t.genres,
              value: movie.genres.length ? (
                <span className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <Badge key={genre.id} href={`/genre/movie/${genre.id}`}>
                      {genre.name}
                    </Badge>
                  ))}
                </span>
              ) : null,
            },
            {
              label: t.productionCountries,
              value: movie.production_countries
                .map(
                  (country) => formatRegion(country.iso_3166_1, locale) || country.name,
                )
                .join(", "),
            },
            {
              label: t.spokenLanguages,
              value: movie.spoken_languages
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
        <DetailSection title={t.topBilledCast}>
          <CastCarousel
            label={t.topBilledCast}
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
          title={movie.title}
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
          href={`https://www.themoviedb.org/movie/${movie.id}/reviews`}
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
    <SectionError what="similarMovies" />
  ) : similar.length > 0 ? (
    <MediaGrid items={similar} />
  ) : (
    <EmptyState compact icon={Film} title={t.noSimilarMovies} />
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    url: `${getSiteUrl()}${localizePath(`/movie/${movie.id}`, locale)}`,
    description: movie.overview || undefined,
    datePublished: movie.release_date || undefined,
    image: buildImageUrl(movie.poster_path, "w780") ?? undefined,
    genre: movie.genres.map((genre) => genre.name),
    inLanguage: locale,
    ...(certification && { contentRating: certification }),
    ...(movie.vote_count > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: movie.vote_average.toFixed(1),
        bestRating: "10",
        ratingCount: movie.vote_count,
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
          id: movie.id,
          mediaType: "movie",
          title: movie.title,
          posterPath: movie.poster_path,
          rating: movie.vote_average,
          year,
        }}
      />
      <MovieHero
        movie={movie}
        credits={credits}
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
            { id: "media", label: t.tabs.media, content: mediaTab },
            {
              id: "reviews",
              label: t.tabs.reviews,
              count: reviews?.total_results,
              content: reviewsTab,
            },
            { id: "similar", label: t.tabs.similarMovies, content: similarTab },
          ]}
        />
        <InfoSidebar
          mediaType="movie"
          links={<ExternalLinks ids={externalIds} homepage={movie.homepage} />}
          facts={[
            { label: t.status, value: dict.status[movie.status] ?? movie.status },
            { label: t.ageRating, value: certification },
            {
              label: t.originalTitle,
              value: movie.original_title !== movie.title ? movie.original_title : null,
            },
            {
              label: t.originalLanguage,
              value: formatLanguage(movie.original_language, locale),
            },
            { label: t.budget, value: formatCurrency(movie.budget, locale) || "—" },
            { label: t.revenue, value: formatCurrency(movie.revenue, locale) || "—" },
            { label: t.collection, value: movie.belongs_to_collection?.name ?? null },
          ]}
          companies={movie.production_companies}
          keywords={keywords}
        >
          <WatchProviders summary={watch} />
        </InfoSidebar>
      </div>
    </>
  );
}
