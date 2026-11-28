"use client";

import { Check } from "lucide-react";
import { useId } from "react";

import { Select, type SelectOption } from "@/components/ui/Select";
import {
  MIN_YEAR,
  RELEASE_VALUES,
  RUNTIME_MAX,
  RUNTIME_STEP,
  SORT_VALUES,
} from "@/lib/constants";
import { formatRuntime } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import type {
  DiscoverFilters,
  DiscoverSort,
  Genre,
  MediaType,
  ReleaseStatus,
} from "@/types/tmdb";

export interface FilterControlsProps {
  filters: DiscoverFilters;
  onChange: (filters: DiscoverFilters) => void;
  genres: Record<MediaType, Genre[]>;
  currentYear: number;
  /** Localized on the server (Intl.DisplayNames) so labels match during hydration. */
  languageOptions: SelectOption[];
  regionOptions: SelectOption[];
}

function Fieldset({
  legend,
  children,
  hint,
}: {
  legend: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="mb-2.5 text-xs font-medium tracking-wide text-muted uppercase">
        {legend}
      </legend>
      {children}
      {hint && <p className="text-xs text-subtle">{hint}</p>}
    </fieldset>
  );
}

const toNumberOrNull = (value: string) => (value === "" ? null : Number(value));

/** Every Discover filter control. Shared by the desktop sidebar and the mobile drawer. */
export function FilterControls({
  filters,
  onChange,
  genres,
  currentYear,
  languageOptions,
  regionOptions,
}: FilterControlsProps) {
  const { locale, dict } = useI18n();
  const t = dict.discover;
  const id = useId();
  const update = (patch: Partial<DiscoverFilters>) => onChange({ ...filters, ...patch });

  const yearOptions: SelectOption[] = [];
  for (let year = currentYear + 2; year >= MIN_YEAR; year--) {
    yearOptions.push({ value: String(year), label: String(year) });
  }

  const runtimeOptions: SelectOption[] = [];
  for (let minutes = RUNTIME_STEP; minutes <= RUNTIME_MAX; minutes += RUNTIME_STEP) {
    runtimeOptions.push({
      value: String(minutes),
      label: formatRuntime(minutes, locale),
    });
  }

  const ratingMin = filters.ratingMin ?? 0;
  const ratingMax = filters.ratingMax ?? 10;
  const typeOptions: { value: MediaType; label: string }[] = [
    { value: "movie", label: dict.common.movies },
    { value: "tv", label: dict.common.tvShows },
  ];

  return (
    <div className="space-y-7">
      <Fieldset legend={t.type}>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-black/40 p-1">
          {typeOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center rounded-md text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-white",
                filters.type === option.value
                  ? "bg-white text-black"
                  : "text-muted hover:text-white",
              )}
            >
              <input
                type="radio"
                name={`${id}-type`}
                value={option.value}
                checked={filters.type === option.value}
                onChange={() => update({ type: option.value, genres: [] })}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </Fieldset>

      <Fieldset
        legend={t.genres}
        hint={filters.genres.length > 1 ? t.genresHint : undefined}
      >
        <div className="flex flex-wrap gap-2">
          {genres[filters.type].length === 0 && (
            <p className="text-xs text-subtle">{t.genresUnavailable}</p>
          )}
          {genres[filters.type].map((genre) => {
            const selected = filters.genres.includes(genre.id);
            return (
              <button
                key={genre.id}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  update({
                    genres: selected
                      ? filters.genres.filter((value) => value !== genre.id)
                      : [...filters.genres, genre.id],
                  })
                }
                className={cn(
                  "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors",
                  selected
                    ? "border-primary bg-primary text-white"
                    : "border-white/20 text-muted hover:border-white/50 hover:text-white",
                )}
              >
                {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                {genre.name}
              </button>
            );
          })}
        </div>
      </Fieldset>

      <Fieldset legend={t.releaseYear}>
        <div className="grid grid-cols-2 gap-3">
          <Select
            label={t.from}
            placeholder={dict.common.any}
            options={yearOptions}
            value={filters.yearFrom?.toString() ?? ""}
            onChange={(event) => update({ yearFrom: toNumberOrNull(event.target.value) })}
          />
          <Select
            label={t.to}
            placeholder={dict.common.any}
            options={yearOptions}
            value={filters.yearTo?.toString() ?? ""}
            onChange={(event) => update({ yearTo: toNumberOrNull(event.target.value) })}
          />
        </div>
        <Select
          label={t.releaseStatus}
          options={RELEASE_VALUES.map((value) => ({ value, label: t.release[value] }))}
          value={filters.release}
          onChange={(event) => update({ release: event.target.value as ReleaseStatus })}
        />
      </Fieldset>

      <Fieldset legend={t.rating}>
        <div className="space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted">
              <label htmlFor={`${id}-rmin`}>{t.minimum}</label>
              <span className="font-semibold text-white">{ratingMin.toFixed(1)}</span>
            </div>
            <input
              id={`${id}-rmin`}
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={ratingMin}
              onChange={(event) => {
                const value = Number(event.target.value);
                update({ ratingMin: value === 0 ? null : Math.min(value, ratingMax) });
              }}
              className="range w-full"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted">
              <label htmlFor={`${id}-rmax`}>{t.maximum}</label>
              <span className="font-semibold text-white">{ratingMax.toFixed(1)}</span>
            </div>
            <input
              id={`${id}-rmax`}
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={ratingMax}
              onChange={(event) => {
                const value = Number(event.target.value);
                update({ ratingMax: value === 10 ? null : Math.max(value, ratingMin) });
              }}
              className="range w-full"
            />
          </div>
        </div>
      </Fieldset>

      <Fieldset legend={t.runtime}>
        <div className="grid grid-cols-2 gap-3">
          <Select
            label={t.min}
            placeholder={dict.common.any}
            options={runtimeOptions}
            value={filters.runtimeMin?.toString() ?? ""}
            onChange={(event) =>
              update({ runtimeMin: toNumberOrNull(event.target.value) })
            }
          />
          <Select
            label={t.max}
            placeholder={dict.common.any}
            options={runtimeOptions}
            value={filters.runtimeMax?.toString() ?? ""}
            onChange={(event) =>
              update({ runtimeMax: toNumberOrNull(event.target.value) })
            }
          />
        </div>
      </Fieldset>

      <Fieldset legend={t.languageRegion}>
        <Select
          label={t.originalLanguage}
          placeholder={t.anyLanguage}
          options={languageOptions}
          value={filters.language ?? ""}
          onChange={(event) => update({ language: event.target.value || null })}
        />
        <Select
          label={t.region}
          placeholder={t.anyRegion}
          options={regionOptions}
          value={filters.region ?? ""}
          onChange={(event) => update({ region: event.target.value || null })}
        />
      </Fieldset>

      <Fieldset legend={t.sort}>
        <Select
          label={t.sortBy}
          hideLabel
          options={SORT_VALUES.map((value) => ({ value, label: t.sortOptions[value] }))}
          value={filters.sort}
          onChange={(event) => update({ sort: event.target.value as DiscoverSort })}
        />
      </Fieldset>
    </div>
  );
}
