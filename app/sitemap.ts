import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/seo";
import {
  dataOrNull,
  getGenres,
  getMovieList,
  getTVList,
  isTmdbConfigured,
} from "@/lib/tmdb";

type Entry = MetadataRoute.Sitemap[number];

function entry(
  siteUrl: string,
  path: string,
  changeFrequency: Entry["changeFrequency"],
  priority: number,
): Entry {
  return {
    url: `${siteUrl}${path}`,
    changeFrequency,
    priority,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const staticRoutes = [
    entry(siteUrl, "/", "daily", 1),
    entry(siteUrl, "/discover", "daily", 0.8),
    entry(siteUrl, "/search", "weekly", 0.6),
  ];

  // Without credentials there is nothing dynamic to list.
  if (!isTmdbConfigured()) return staticRoutes;

  const [popularMovies, popularTV, movieGenres, tvGenres] = await Promise.all([
    getMovieList("popular", "en"),
    getTVList("popular", "en"),
    getGenres("movie", "en"),
    getGenres("tv", "en"),
  ]);

  const movies = (dataOrNull(popularMovies)?.results ?? []).map((movie) =>
    entry(siteUrl, `/movie/${movie.id}`, "weekly", 0.7),
  );
  const shows = (dataOrNull(popularTV)?.results ?? []).map((show) =>
    entry(siteUrl, `/tv/${show.id}`, "weekly", 0.7),
  );
  const genres = [
    ...(dataOrNull(movieGenres)?.genres ?? []).map((genre) => `/genre/movie/${genre.id}`),
    ...(dataOrNull(tvGenres)?.genres ?? []).map((genre) => `/genre/tv/${genre.id}`),
  ].map((path) => entry(siteUrl, path, "weekly", 0.5));

  return [...staticRoutes, ...genres, ...movies, ...shows];
}
