import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GenreView } from "@/components/genre/GenreView";
import { Link } from "@/components/i18n/LocalizedLink";
import { PageContainer } from "@/components/layout/PageContainer";
import { DEFAULT_DISCOVER_FILTERS, GENRE_EQUIVALENTS, MIN_YEAR } from "@/lib/constants";
import { filtersKey } from "@/lib/discover";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { loadDiscover, loadGenres } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";
import { expectData, getGenres, getToday } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import {
  getParam,
  isDiscoverSort,
  parseId,
  parseInteger,
  parseMediaType,
} from "@/lib/validators";
import type { DiscoverFilters, Genre, MediaType } from "@/types/tmdb";

type GenreParams = PageProps<"/genre/[mediaType]/[id]">["params"];

async function resolveGenre(params: GenreParams) {
  const { mediaType, id } = await params;
  const type = parseMediaType(mediaType);
  const genreId = parseId(id);
  if (!type || !genreId) return null;
  return { type, genreId };
}

function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase() + value.slice(1);
}

function genreTitle(dict: Dictionary, type: MediaType, name: string): string {
  return fmt(type === "movie" ? dict.genre.movieTitle : dict.genre.tvTitle, {
    genre: capitalize(name),
  });
}

export async function generateMetadata({
  params,
}: PageProps<"/genre/[mediaType]/[id]">): Promise<Metadata> {
  const [{ locale, dict }, resolved] = await Promise.all([
    getI18n(),
    resolveGenre(params),
  ]);
  if (!resolved) return { title: dict.meta.genreNotFound };
  const genres = await loadGenres(resolved.type, locale);
  const genre = genres.find((item) => item.id === resolved.genreId);
  if (genres.length > 0 && !genre) return { title: dict.meta.genreNotFound };
  const typeLabel = resolved.type === "movie" ? dict.common.movies : dict.common.tvShows;
  const name = genre ? genreTitle(dict, resolved.type, genre.name) : typeLabel;
  return buildPageMetadata({
    title: name,
    description: fmt(dict.meta.genreDescription, { name: name.toLocaleLowerCase() }),
    path: `/genre/${resolved.type}/${resolved.genreId}`,
    locale,
  });
}

/** Link target for the same genre in the other media type, if one exists. */
function equivalentGenreId(
  genre: Genre,
  from: MediaType,
  otherGenres: Genre[],
): number | null {
  const mapped = GENRE_EQUIVALENTS[from][genre.id];
  if (mapped && otherGenres.some((other) => other.id === mapped)) return mapped;
  const sameId = otherGenres.find((other) => other.id === genre.id);
  if (sameId) return sameId.id;
  const sameName = otherGenres.find(
    (other) => other.name.toLowerCase() === genre.name.toLowerCase(),
  );
  return sameName?.id ?? null;
}

export default async function GenrePage({
  params,
  searchParams,
}: PageProps<"/genre/[mediaType]/[id]">) {
  const [{ locale, dict }, resolved] = await Promise.all([
    getI18n(),
    resolveGenre(params),
  ]);
  if (!resolved) notFound();
  const { type, genreId } = resolved;
  const otherType: MediaType = type === "movie" ? "tv" : "movie";

  const genres = expectData(await getGenres(type, locale)).genres;
  const genre = genres.find((item) => item.id === genreId);
  if (!genre) notFound();

  const [query, otherGenres, today] = await Promise.all([
    searchParams,
    loadGenres(otherType, locale),
    getToday(),
  ]);
  const currentYear = Number(today.slice(0, 4));
  const year = parseInteger(getParam(query, "year"), MIN_YEAR, currentYear + 1);
  const rating = parseInteger(getParam(query, "rating"), 1, 9);
  const sort = getParam(query, "sort");

  const filters: DiscoverFilters = {
    ...DEFAULT_DISCOVER_FILTERS,
    type,
    genres: [genreId],
    yearFrom: year,
    yearTo: year,
    ratingMin: rating,
    sort: isDiscoverSort(sort) ? sort : "popularity",
  };
  const initial = await loadDiscover(filters, 1, locale);
  const otherId = equivalentGenreId(genre, type, otherGenres);
  const typeLabel: Record<MediaType, string> = {
    movie: dict.common.movies,
    tv: dict.common.tvShows,
  };

  const toggle: { type: MediaType; href: string | null }[] = [
    {
      type: "movie",
      href:
        type === "movie"
          ? `/genre/movie/${genreId}`
          : otherId
            ? `/genre/movie/${otherId}`
            : null,
    },
    {
      type: "tv",
      href:
        type === "tv" ? `/genre/tv/${genreId}` : otherId ? `/genre/tv/${otherId}` : null,
    },
  ];

  return (
    <PageContainer>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-widest text-primary-text uppercase">
            {dict.genre.label}
          </p>
          <h1 className="text-[32px] leading-tight font-black tracking-tight text-white sm:text-5xl">
            {genreTitle(dict, type, genre.name)}
          </h1>
        </div>
        <nav
          aria-label={dict.genre.mediaType}
          className="flex gap-1 rounded-lg bg-surface p-1"
        >
          {toggle.map((option) =>
            option.href ? (
              <Link
                key={option.type}
                href={option.href}
                aria-current={option.type === type ? "page" : undefined}
                className={cn(
                  "rounded-md px-4 py-2 text-sm font-semibold transition-colors",
                  option.type === type
                    ? "bg-white text-black"
                    : "text-muted hover:text-white",
                )}
              >
                {typeLabel[option.type]}
              </Link>
            ) : (
              <span
                key={option.type}
                className="cursor-not-allowed rounded-md px-4 py-2 text-sm font-semibold text-subtle"
                title={fmt(dict.genre.noMatching, { type: typeLabel[option.type] })}
                aria-disabled="true"
              >
                {typeLabel[option.type]}
              </span>
            ),
          )}
        </nav>
      </div>

      <GenreView
        key={filtersKey(filters)}
        initialFilters={filters}
        initialData={initial.ok ? { filters, data: initial.data } : null}
        currentYear={currentYear}
      />
    </PageContainer>
  );
}
