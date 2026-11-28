"use client";

import { SlidersHorizontal, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import type { SelectOption } from "@/components/ui/Select";
import { useDiscover, type InitialDiscover } from "@/hooks/useDiscover";
import { useFeelingLucky } from "@/hooks/useFeelingLucky";
import { DEFAULT_DISCOVER_FILTERS } from "@/lib/constants";
import { countActiveFilters, filtersKey, filtersToSearchParams } from "@/lib/discover";
import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";
import type { DiscoverFilters, Genre, Keyword, MediaType } from "@/types/tmdb";

import { DiscoverResults } from "./DiscoverResults";
import { FilterDrawer } from "./FilterDrawer";
import { FilterSidebar } from "./FilterSidebar";

interface DiscoverViewProps {
  initialFilters: DiscoverFilters;
  initialData: InitialDiscover | null;
  genres: Record<MediaType, Genre[]>;
  /** Names for the keyword ids in the URL (from clickable keyword badges). */
  keywords: Keyword[];
  currentYear: number;
  languageOptions: SelectOption[];
  regionOptions: SelectOption[];
}

/**
 * Filters are edited as a draft and only applied (URL + query) on "Apply Filters",
 * so changing several controls doesn't fire a request per change.
 */
export function DiscoverView({
  initialFilters,
  initialData,
  genres,
  keywords,
  currentYear,
  languageOptions,
  regionOptions,
}: DiscoverViewProps) {
  const { dict } = useI18n();
  const t = dict.discover;
  const [applied, setApplied] = useState(initialFilters);
  const [draft, setDraft] = useState(initialFilters);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const lucky = useFeelingLucky();

  const discover = useDiscover(applied, initialData);
  const dirty = filtersKey(draft) !== filtersKey(applied);
  const activeCount = countActiveFilters(applied);
  const keywordNames = new Map(keywords.map((keyword) => [keyword.id, keyword.name]));

  useEffect(() => {
    const next = `${window.location.pathname}?${filtersToSearchParams(applied).toString()}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [applied]);

  const apply = () => {
    setApplied(draft);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    const defaults = { ...DEFAULT_DISCOVER_FILTERS, type: draft.type };
    setDraft(defaults);
    setApplied(defaults);
    setDrawerOpen(false);
  };

  const removeKeyword = (id: number) => {
    const next = (filters: DiscoverFilters) => ({
      ...filters,
      keywords: filters.keywords.filter((value) => value !== id),
    });
    setDraft(next);
    setApplied(next);
  };

  const shared = {
    filters: draft,
    onChange: setDraft,
    genres,
    currentYear,
    languageOptions,
    regionOptions,
    dirty,
    lucky: lucky.pending,
    onApply: apply,
    onReset: reset,
    onLucky: () => void lucky.run(draft),
  };

  return (
    <div className="flex gap-8">
      <FilterSidebar {...shared} />
      <FilterDrawer {...shared} open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="min-w-0 flex-1">
        {applied.keywords.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-2">
            {applied.keywords.map((id) => {
              const name = keywordNames.get(id) ?? `#${id}`;
              return (
                <li key={id}>
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/60 bg-primary/10 pr-1 pl-3 text-xs font-medium text-white">
                    <Tag className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {fmt(t.keyword, { name })}
                    <button
                      type="button"
                      onClick={() => removeKeyword(id)}
                      className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/15"
                      aria-label={fmt(t.removeKeyword, { name })}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <DiscoverResults
          discover={discover}
          toolbar={
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
              leftIcon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
              aria-haspopup="dialog"
            >
              {activeCount > 0 ? fmt(t.filtersCount, { count: activeCount }) : t.filters}
            </Button>
          }
          emptyAction={
            <Button variant="secondary" size="sm" onClick={reset}>
              {t.resetAll}
            </Button>
          }
        />
      </div>
    </div>
  );
}
