import type { Metadata } from "next";

import { LibraryView } from "@/components/library/LibraryView";
import { PageContainer } from "@/components/layout/PageContainer";
import { getI18n } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getI18n();
  return {
    ...buildPageMetadata({
      title: dict.meta.watchlistTitle,
      description: dict.meta.watchlistDescription,
      path: "/watchlist",
      locale,
    }),
    robots: { index: false, follow: true },
  };
}

export default function WatchlistPage() {
  return (
    <PageContainer className="max-w-[1600px]">
      <LibraryView kind="watchlist" />
    </PageContainer>
  );
}
