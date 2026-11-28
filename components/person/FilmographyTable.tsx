"use client";

import { Clapperboard } from "lucide-react";
import { useMemo, useState } from "react";

import { Link } from "@/components/i18n/LocalizedLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Select";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { fmt, plural } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";
import type { FilmographyRole, FilmographyRow } from "@/lib/person";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";

type TypeFilter = "all" | "movie" | "tv";
type SortOrder = "newest" | "oldest" | "popularity";

const TYPE_FILTERS: { value: TypeFilter; key: "all" | "movies" | "tvShows" }[] = [
  { value: "all", key: "all" },
  { value: "movie", key: "movies" },
  { value: "tv", key: "tvShows" },
];

const SORT_ORDERS: readonly SortOrder[] = ["newest", "oldest", "popularity"];
const PAGE_SIZE = 50;

function compareRows(a: FilmographyRow, b: FilmographyRow, order: SortOrder): number {
  if (order === "popularity") return b.popularity - a.popularity;
  // Undated (announced) titles go first for "newest" and last for "oldest".
  if (!a.date && !b.date) return a.title.localeCompare(b.title);
  if (!a.date) return order === "newest" ? -1 : 1;
  if (!b.date) return order === "newest" ? 1 : -1;
  return order === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
}

function formatRole(role: FilmographyRole, dict: Dictionary, locale: Locale): string {
  if (role.kind === "crew") return role.value;
  const character = role.value ? fmt(dict.person.as, { character: role.value }) : "";
  const episodes = role.episodes
    ? plural(locale, role.episodes, dict.person.episodes)
    : "";
  if (character && episodes) return `${character} (${episodes})`;
  return character || episodes;
}

export function FilmographyTable({ rows }: { rows: FilmographyRow[] }) {
  const { locale, dict } = useI18n();
  const t = dict.person;
  const [type, setType] = useState<TypeFilter>("all");
  const [order, setOrder] = useState<SortOrder>("newest");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const counts = useMemo(
    () => ({
      all: rows.length,
      movie: rows.filter((row) => row.mediaType === "movie").length,
      tv: rows.filter((row) => row.mediaType === "tv").length,
    }),
    [rows],
  );

  const visible = useMemo(
    () =>
      rows
        .filter((row) => type === "all" || row.mediaType === type)
        .sort((a, b) => compareRows(a, b, order)),
    [rows, type, order],
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div role="group" aria-label={t.filterByType} className="flex gap-2">
          {TYPE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={type === filter.value}
              onClick={() => {
                setType(filter.value);
                setLimit(PAGE_SIZE);
              }}
              className={cn(
                "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
                type === filter.value
                  ? "border-white bg-white text-black"
                  : "border-white/20 text-muted hover:border-white/50 hover:text-white",
              )}
            >
              {dict.common[filter.key]}{" "}
              <span className="text-xs opacity-70">{counts[filter.value]}</span>
            </button>
          ))}
        </div>
        <Select
          label={t.sortFilmography}
          hideLabel
          options={SORT_ORDERS.map((value) => ({ value, label: t.sort[value] }))}
          value={order}
          onChange={(event) => setOrder(event.target.value as SortOrder)}
          containerClassName="w-44"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState compact icon={Clapperboard} title={t.noCredits} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">{t.filmography}</caption>
              <thead className="bg-surface text-xs tracking-wide text-subtle uppercase">
                <tr>
                  <th scope="col" className="w-20 px-4 py-3 font-medium">
                    {t.year}
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {t.titleColumn}
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {t.roleColumn}
                  </th>
                  <th scope="col" className="w-24 px-4 py-3 font-medium">
                    {t.typeColumn}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visible.slice(0, limit).map((row) => (
                  <tr key={row.key} className="transition-colors hover:bg-white/5">
                    <td className="px-4 py-3 text-muted tabular-nums">
                      {row.year || t.tba}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/${row.mediaType}/${row.id}`}
                        className="font-medium text-white hover:underline"
                      >
                        {row.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {row.roles
                        .map((role) => formatRole(role, dict, locale))
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-xs font-medium",
                          row.mediaType === "movie"
                            ? "bg-primary/15 text-primary-text"
                            : "bg-white/10 text-white",
                        )}
                      >
                        {row.mediaType === "movie" ? dict.common.movie : dict.common.tv}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length > limit && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((value) => value + PAGE_SIZE)}
                className="rounded-md bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
              >
                {fmt(dict.common.remaining, { count: visible.length - limit })}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
