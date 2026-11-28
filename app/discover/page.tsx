import type { Metadata } from "next";
import { Suspense } from "react";

import { DiscoverView } from "@/components/discover/DiscoverView";
import { PageContainer, PageHeader } from "@/components/layout/PageContainer";
import type { SelectOption } from "@/components/ui/Select";
import { MediaGridSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { LANGUAGE_CODES, REGION_CODES } from "@/lib/constants";
import { filtersKey } from "@/lib/discover";
import { formatLanguage, formatRegion } from "@/lib/formatters";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { loadDiscover, loadGenres, loadKeywords } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";
import { getToday } from "@/lib/tmdb";
import { parseDiscoverFilters } from "@/lib/validators";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getI18n();
  return buildPageMetadata({
    title: dict.meta.discoverTitle,
    description: dict.meta.discoverDescription,
    path: "/discover",
    locale,
  });
}

/** Options labelled in the UI language, sorted alphabetically for that language. */
function localizedOptions(
  codes: readonly string[],
  label: (code: string) => string,
  locale: Locale,
): SelectOption[] {
  return codes
    .map((code) => ({ value: code, label: label(code) }))
    .sort((a, b) => a.label.localeCompare(b.label, INTL_LOCALE[locale]));
}

function DiscoverSkeleton() {
  return (
    <div className="flex gap-8" role="status" aria-busy="true">
      <Skeleton className="hidden h-[70vh] w-72 shrink-0 rounded-xl lg:block" />
      <div className="flex-1">
        <Skeleton className="mb-4 h-10 w-48" />
        <MediaGridSkeleton count={15} />
      </div>
    </div>
  );
}

async function DiscoverContent({
  searchParams,
}: Pick<PageProps<"/discover">, "searchParams">) {
  const [{ locale }, params, today] = await Promise.all([
    getI18n(),
    searchParams,
    getToday(),
  ]);
  const currentYear = Number(today.slice(0, 4));
  const filters = parseDiscoverFilters(params, currentYear);

  const [initial, movieGenres, tvGenres, keywords] = await Promise.all([
    loadDiscover(filters, 1, locale),
    loadGenres("movie", locale),
    loadGenres("tv", locale),
    loadKeywords(filters.keywords),
  ]);

  return (
    <DiscoverView
      key={filtersKey(filters)}
      initialFilters={filters}
      initialData={initial.ok ? { filters, data: initial.data } : null}
      genres={{ movie: movieGenres, tv: tvGenres }}
      keywords={keywords}
      currentYear={currentYear}
      languageOptions={localizedOptions(
        LANGUAGE_CODES,
        (code) => formatLanguage(code, locale),
        locale,
      )}
      regionOptions={localizedOptions(
        REGION_CODES,
        (code) => formatRegion(code, locale),
        locale,
      )}
    />
  );
}

export default async function DiscoverPage({ searchParams }: PageProps<"/discover">) {
  const { dict } = await getI18n();
  return (
    <PageContainer>
      <PageHeader title={dict.discover.title} description={dict.discover.description} />
      <Suspense fallback={<DiscoverSkeleton />}>
        <DiscoverContent searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}
