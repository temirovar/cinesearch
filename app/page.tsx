import { Fragment, Suspense } from "react";

import { HeroSection } from "@/components/home/HeroSection";
import { MediaRow } from "@/components/home/MediaRow";
import { RecentlyViewedRow } from "@/components/home/RecentlyViewedRow";
import { SetupNotice } from "@/components/home/SetupNotice";
import { ErrorState } from "@/components/ui/ErrorState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HeroSkeleton, RowSkeleton } from "@/components/ui/Skeleton";
import { HOME_ROWS, loadHeroItems, loadHomeRow, type HomeRowConfig } from "@/lib/home";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";

async function HomeHero() {
  const { locale, dict } = await getI18n();
  const result = await loadHeroItems(locale);

  if (!result.ok) {
    return (
      <div className="px-4 pt-28 pb-32 sm:px-6 lg:px-12">
        {result.error.code === "not_configured" ? (
          <SetupNotice />
        ) : (
          <ErrorState
            title={dict.home.featuredError}
            message={dict.errors.api[result.error.code] ?? dict.errors.message}
          />
        )}
      </div>
    );
  }

  if (result.data.length === 0) return <div className="h-32" />;
  return <HeroSection items={result.data} />;
}

async function HomeRow({ row }: { row: HomeRowConfig }) {
  const { locale, dict } = await getI18n();
  const title = dict.home.rows[row.key];
  const result = await loadHomeRow(row.key, locale);

  if (!result.ok) {
    // The hero already explains a missing token; don't repeat it in every row.
    if (result.error.code === "not_configured") return null;
    return (
      <section className="px-4 sm:px-6 lg:px-12" aria-label={title}>
        <SectionHeading title={title} />
        <ErrorState
          compact
          title={fmt(dict.home.rowError, { title })}
          message={dict.errors.api[result.error.code] ?? dict.errors.message}
        />
      </section>
    );
  }

  if (result.data.length === 0) return null;
  return <MediaRow title={title} href={row.href} items={result.data} />;
}

/** Rows after the first two skip rendering work until they scroll near the viewport. */
const deferredRow = "[content-visibility:auto] [contain-intrinsic-size:auto_420px]";

export default async function HomePage() {
  const { dict } = await getI18n();

  return (
    <>
      <h1 className="sr-only">{dict.home.srTitle}</h1>
      <Suspense fallback={<HeroSkeleton />}>
        <HomeHero />
      </Suspense>
      <div className="relative z-10 -mt-20 space-y-6 sm:-mt-24 lg:space-y-8">
        {HOME_ROWS.map((row, index) => (
          <Fragment key={row.key}>
            <div className={index >= 2 ? deferredRow : undefined}>
              <Suspense fallback={<RowSkeleton />}>
                <HomeRow row={row} />
              </Suspense>
            </div>
            {index === 1 && <RecentlyViewedRow />}
          </Fragment>
        ))}
      </div>
    </>
  );
}
