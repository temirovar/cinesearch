import { getDirectors, getWriters } from "@/lib/credits";
import { formatCurrency, formatDate, formatRuntime } from "@/lib/formatters";
import { getI18n } from "@/lib/i18n/server";
import { getYear } from "@/lib/utils";
import type { MovieDetails } from "@/types/movie";
import type { Credit } from "@/types/tmdb";

import { PeopleLinks } from "./CastGrid";
import { DetailHero } from "./DetailHero";

interface MovieHeroProps {
  movie: MovieDetails;
  credits: Credit | null;
  trailerKey: string | null;
  certification: string | null;
}

export async function MovieHero({
  movie,
  credits,
  trailerKey,
  certification,
}: MovieHeroProps) {
  const { locale, dict } = await getI18n();
  const t = dict.detail;
  const directors = credits ? getDirectors(credits.crew) : [];
  const writers = credits ? getWriters(credits.crew) : [];

  return (
    <DetailHero
      media={{
        id: movie.id,
        mediaType: "movie",
        title: movie.title,
        posterPath: movie.poster_path,
        rating: movie.vote_average,
        year: getYear(movie.release_date),
      }}
      backdropPath={movie.backdrop_path}
      tagline={movie.tagline}
      voteCount={movie.vote_count}
      meta={[
        formatRuntime(movie.runtime, locale),
        formatDate(movie.release_date, locale),
      ]}
      genres={movie.genres}
      overview={movie.overview}
      trailerKey={trailerKey}
      certification={certification}
      facts={[
        {
          label: directors.length > 1 ? t.directors : t.director,
          value: directors.length > 0 ? <PeopleLinks people={directors} /> : null,
        },
        {
          label: writers.length > 1 ? t.writers : t.writer,
          value: writers.length > 0 ? <PeopleLinks people={writers} /> : null,
        },
        { label: t.budget, value: formatCurrency(movie.budget, locale) },
        { label: t.revenue, value: formatCurrency(movie.revenue, locale) },
      ]}
    />
  );
}
