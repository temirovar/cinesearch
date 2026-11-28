"use client";

import { useEffect, useState } from "react";

import { DiscoverResults } from "@/components/discover/DiscoverResults";
import { Button } from "@/components/ui/Button";
import { Select, type SelectOption } from "@/components/ui/Select";
import { MIN_YEAR, RATING_FILTER_VALUES, SORT_VALUES } from "@/lib/constants";
import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";
import { useDiscover, type InitialDiscover } from "@/hooks/useDiscover";
import type { DiscoverFilters, DiscoverSort } from "@/types/tmdb";

interface GenreViewProps {
  initialFilters: DiscoverFilters;
  initialData: InitialDiscover | null;
  currentYear: number;
}

function syncUrl(filters: DiscoverFilters) {
  const params = new URLSearchParams();
  if (filters.yearFrom) params.set("year", String(filters.yearFrom));
  if (filters.ratingMin) params.set("rating", String(filters.ratingMin));
  if (filters.sort !== "popularity") params.set("sort", filters.sort);
  const search = params.toString();
  const next = `${window.location.pathname}${search ? `?${search}` : ""}`;
  if (next !== `${window.location.pathname}${window.location.search}`) {
    window.history.replaceState(window.history.state, "", next);
  }
}

/** Genre results with year / rating / sort filters (applied immediately). */
export function GenreView({ initialFilters, initialData, currentYear }: GenreViewProps) {
  const { dict } = useI18n();
  const t = dict.genre;
  const [filters, setFilters] = useState(initialFilters);
  const discover = useDiscover(filters, initialData);

  useEffect(() => {
    syncUrl(filters);
  }, [filters]);

  const yearOptions: SelectOption[] = [];
  for (let year = currentYear + 1; year >= MIN_YEAR; year--)
    yearOptions.push({ value: String(year), label: String(year) });

  const hasFilters =
    filters.yearFrom !== null ||
    filters.ratingMin !== null ||
    filters.sort !== "popularity";

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
        <Select
          label={t.year}
          placeholder={t.anyYear}
          options={yearOptions}
          value={filters.yearFrom?.toString() ?? ""}
          onChange={(event) => {
            const year = event.target.value ? Number(event.target.value) : null;
            setFilters((current) => ({ ...current, yearFrom: year, yearTo: year }));
          }}
          containerClassName="sm:w-40"
        />
        <Select
          label={t.rating}
          placeholder={t.anyRating}
          options={RATING_FILTER_VALUES.map((value) => ({
            value,
            label: fmt(t.ratingPlus, { rating: value }),
          }))}
          value={filters.ratingMin?.toString() ?? ""}
          onChange={(event) => {
            const rating = event.target.value ? Number(event.target.value) : null;
            setFilters((current) => ({ ...current, ratingMin: rating }));
          }}
          containerClassName="sm:w-40"
        />
        <Select
          label={dict.discover.sortBy}
          options={SORT_VALUES.map((value) => ({
            value,
            label: dict.discover.sortOptions[value],
          }))}
          value={filters.sort}
          onChange={(event) => {
            const sort = event.target.value as DiscoverSort;
            setFilters((current) => ({ ...current, sort }));
          }}
          containerClassName="col-span-2 sm:w-48"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            className="col-span-2 sm:col-span-1"
            onClick={() =>
              setFilters((current) => ({
                ...current,
                yearFrom: null,
                yearTo: null,
                ratingMin: null,
                sort: "popularity",
              }))
            }
          >
            {t.clearFilters}
          </Button>
        )}
      </div>
      <DiscoverResults discover={discover} />
    </div>
  );
}
