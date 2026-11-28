import { formatRuntime } from "@/lib/formatters";
import { formatNumber, plural } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { getYear } from "@/lib/utils";
import type { TVDetails } from "@/types/tv";

import { PeopleLinks } from "./CastGrid";
import { DetailHero } from "./DetailHero";

interface TVHeroProps {
  show: TVDetails;
  trailerKey: string | null;
  certification: string | null;
}

export function tvYearRange(show: TVDetails): string {
  const start = getYear(show.first_air_date);
  if (!start) return "";
  const end = getYear(show.last_air_date);
  if (show.in_production || show.status === "Returning Series") return `${start}–`;
  return end && end !== start ? `${start}–${end}` : start;
}

export async function TVHero({ show, trailerKey, certification }: TVHeroProps) {
  const { locale, dict } = await getI18n();
  const t = dict.detail;
  const runtime = show.episode_run_time?.[0] ?? show.last_episode_to_air?.runtime ?? null;

  return (
    <DetailHero
      media={{
        id: show.id,
        mediaType: "tv",
        title: show.name,
        posterPath: show.poster_path,
        rating: show.vote_average,
        year: getYear(show.first_air_date),
      }}
      backdropPath={show.backdrop_path}
      tagline={show.tagline}
      voteCount={show.vote_count}
      meta={[
        tvYearRange(show),
        show.number_of_seasons
          ? plural(locale, show.number_of_seasons, t.seasonsList)
          : "",
        dict.status[show.status] ?? show.status,
      ]}
      genres={show.genres}
      overview={show.overview}
      trailerKey={trailerKey}
      certification={certification}
      facts={[
        {
          label: t.createdBy,
          value:
            show.created_by.length > 0 ? <PeopleLinks people={show.created_by} /> : null,
        },
        {
          label: t.networks,
          value: show.networks
            .map((network) => network.name)
            .slice(0, 3)
            .join(", "),
        },
        {
          label: t.episodes,
          value: show.number_of_episodes
            ? formatNumber(show.number_of_episodes, locale)
            : null,
        },
        { label: t.episodeRuntime, value: formatRuntime(runtime, locale) },
      ]}
    />
  );
}
