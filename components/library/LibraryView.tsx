"use client";

import { Bookmark, Download, Film, Heart, Trash2, Tv, Upload, X } from "lucide-react";
import { useMemo, useRef, useState, type ChangeEvent } from "react";

import { MediaCard } from "@/components/media/MediaCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { MEDIA_GRID_CLASSES, MediaGridSkeleton } from "@/components/ui/Skeleton";
import { useFavorites } from "@/hooks/useFavorites";
import { useWatchlist } from "@/hooks/useWatchlist";
import { fmt, plural } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/I18nProvider";
import { useToast } from "@/providers/ToastProvider";
import { itemsFromExport } from "@/store/libraryUtils";
import type { LibraryFilter, LibrarySort, WatchlistItem } from "@/types/store";

type LibraryKind = "watchlist" | "favorites";

const FILTERS: { value: LibraryFilter; key: "all" | "movies" | "tvShows" }[] = [
  { value: "all", key: "all" },
  { value: "movie", key: "movies" },
  { value: "tv", key: "tvShows" },
];

const SORTS: readonly LibrarySort[] = ["added", "title", "rating"];

function sortItems(items: WatchlistItem[], sort: LibrarySort): WatchlistItem[] {
  const copy = [...items];
  if (sort === "title") return copy.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "rating") return copy.sort((a, b) => b.rating - a.rating);
  return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

/** Trigger a JSON file download in the browser. */
function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Shared Watchlist / Favorites page body, backed by the persisted Zustand stores. */
export function LibraryView({ kind }: { kind: LibraryKind }) {
  const { locale, dict } = useI18n();
  const t = dict.library;
  const watchlist = useWatchlist();
  const favorites = useFavorites();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [sort, setSort] = useState<LibrarySort>("added");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const library = kind === "watchlist" ? watchlist : favorites;
  const { items, hasHydrated } = library;
  const copy =
    kind === "watchlist"
      ? {
          title: t.watchlistTitle,
          noun: t.watchlistNoun,
          empty: t.watchlistEmpty,
          emptyText: t.watchlistEmptyText,
        }
      : {
          title: t.favoritesTitle,
          noun: t.favoritesNoun,
          empty: t.favoritesEmpty,
          emptyText: t.favoritesEmptyText,
        };

  const counts = useMemo(
    () => ({
      all: items.length,
      movie: items.filter((item) => item.mediaType === "movie").length,
      tv: items.filter((item) => item.mediaType === "tv").length,
    }),
    [items],
  );

  const visible = useMemo(
    () =>
      sortItems(
        filter === "all" ? items : items.filter((item) => item.mediaType === filter),
        sort,
      ),
    [items, filter, sort],
  );

  const exportList = () => {
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(`cinesearch-${kind}-${date}.json`, {
      app: "cinesearch",
      type: kind,
      version: 1,
      exportedAt: new Date().toISOString(),
      items,
    });
  };

  const importList = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      const entries = itemsFromExport(data);
      if (!Array.isArray(entries)) throw new Error("invalid export");
      const { added, skipped } = library.importItems(entries);
      if (added === 0) {
        toast({
          title: t.importNothing,
          description: skipped ? plural(locale, skipped, t.importSkipped) : undefined,
        });
      } else {
        toast({
          title: plural(locale, added, t.imported),
          description: skipped ? plural(locale, skipped, t.importSkipped) : undefined,
          variant: "success",
          icon: kind === "watchlist" ? "watchlist" : "favorite",
        });
      }
    } catch {
      toast({ title: t.importFailed, variant: "error", icon: "error" });
    }
  };

  const Icon = kind === "watchlist" ? Bookmark : Heart;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-[32px] leading-tight font-bold tracking-tight text-white sm:text-4xl">
            <Icon
              className={cn(
                "h-8 w-8",
                kind === "favorites" ? "fill-primary text-primary" : "text-white",
              )}
              aria-hidden="true"
            />
            {copy.title}
          </h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {hasHydrated ? plural(locale, items.length, t.savedCount) : " "}
          </p>
        </div>
        {hasHydrated && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => void importList(event)}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              title={t.importHint}
              leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
            >
              {t.import}
            </Button>
            {items.length > 0 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={exportList}
                  title={fmt(t.exportHint, { noun: copy.noun })}
                  leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                >
                  {t.export}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmOpen(true)}
                  leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  aria-haspopup="dialog"
                >
                  {t.clearAll}
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {!hasHydrated ? (
        <MediaGridSkeleton count={12} label={dict.common.loading} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Icon}
          title={copy.empty}
          description={copy.emptyText}
          action={
            <>
              <ButtonLink
                href="/discover?type=movie"
                leftIcon={<Film className="h-4 w-4" aria-hidden="true" />}
              >
                {t.browseMovies}
              </ButtonLink>
              <ButtonLink
                href="/discover?type=tv"
                variant="secondary"
                leftIcon={<Tv className="h-4 w-4" aria-hidden="true" />}
              >
                {t.browseTv}
              </ButtonLink>
            </>
          }
        />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div role="group" aria-label={t.filterByType} className="flex gap-2">
              {FILTERS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filter === option.value}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
                    filter === option.value
                      ? "border-white bg-white text-black"
                      : "border-white/20 text-muted hover:border-white/50 hover:text-white",
                  )}
                >
                  {dict.common[option.key]}{" "}
                  <span className="text-xs opacity-70">{counts[option.value]}</span>
                </button>
              ))}
            </div>
            <Select
              label={t.sortBy}
              hideLabel
              options={SORTS.map((value) => ({ value, label: t.sort[value] }))}
              value={sort}
              onChange={(event) => setSort(event.target.value as LibrarySort)}
              containerClassName="w-44"
            />
          </div>

          {visible.length === 0 ? (
            <EmptyState
              compact
              icon={filter === "tv" ? Tv : Film}
              title={fmt(filter === "tv" ? t.noTvIn : t.noMoviesIn, { noun: copy.noun })}
            />
          ) : (
            <ul className={MEDIA_GRID_CLASSES}>
              {visible.map((item) => (
                <li key={`${item.mediaType}-${item.id}`}>
                  <MediaCard
                    item={item}
                    extraAction={
                      <button
                        type="button"
                        onClick={() => {
                          library.remove(item.id, item.mediaType);
                          toast({
                            title:
                              kind === "watchlist"
                                ? dict.toast.removedFromWatchlist
                                : dict.toast.removedFromFavorites,
                            description: item.title,
                            icon:
                              kind === "watchlist"
                                ? "watchlist-remove"
                                : "favorite-remove",
                          });
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/30 transition-colors hover:bg-primary"
                        aria-label={fmt(t.removeFrom, {
                          title: item.title,
                          noun: copy.noun,
                        })}
                        title={t.remove}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={fmt(t.confirmTitle, { noun: copy.noun })}
        description={
          items.length === 1 ? t.confirmOne : fmt(t.confirmMany, { count: items.length })
        }
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              {dict.common.cancel}
            </Button>
            <Button
              onClick={() => {
                library.clear();
                setConfirmOpen(false);
                toast({ title: fmt(t.cleared, { noun: copy.noun }), icon: "info" });
              }}
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            >
              {t.clearAll}
            </Button>
          </div>
        }
      >
        <p className="text-sm text-muted">{t.storedNote}</p>
      </Modal>
    </div>
  );
}
