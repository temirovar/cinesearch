import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer, PageHeader } from "@/components/layout/PageContainer";
import { SearchView } from "@/components/search/SearchView";
import { MediaGridSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { loadHomeRow } from "@/lib/home";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { loadSearch } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";
import { dataOrNull } from "@/lib/tmdb";
import { getParam, parseQuery, parseSearchType } from "@/lib/validators";

export async function generateMetadata({
  searchParams,
}: PageProps<"/search">): Promise<Metadata> {
  const [{ locale, dict }, params] = await Promise.all([getI18n(), searchParams]);
  const query = parseQuery(getParam(params, "q"));
  return buildPageMetadata({
    title: query ? fmt(dict.meta.searchQueryTitle, { query }) : dict.meta.searchTitle,
    description: dict.meta.searchDescription,
    path: "/search",
    locale,
  });
}

function SearchSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <Skeleton className="h-14 w-full" />
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <MediaGridSkeleton className="mt-10" count={12} />
    </div>
  );
}

async function SearchContent({
  searchParams,
}: Pick<PageProps<"/search">, "searchParams">) {
  const [{ locale }, params] = await Promise.all([getI18n(), searchParams]);
  const query = parseQuery(getParam(params, "q"));
  const type = parseSearchType(getParam(params, "type"));

  const [initial, trending] = await Promise.all([
    query ? loadSearch(type, query, 1, locale) : null,
    loadHomeRow("trendingWeek", locale),
  ]);

  return (
    <SearchView
      key={`${type}:${query}`}
      initialQuery={query}
      initialType={type}
      initialData={initial?.ok ? { query, type, data: initial.data } : null}
      trending={(dataOrNull(trending) ?? []).slice(0, 12)}
    />
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { dict } = await getI18n();
  return (
    <PageContainer className="max-w-[1600px]">
      <PageHeader title={dict.search.title} description={dict.search.description} />
      <Suspense fallback={<SearchSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}
