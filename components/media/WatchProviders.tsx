import { ExternalLink, MonitorPlay } from "lucide-react";

import { TmdbImage } from "@/components/ui/TmdbImage";
import type { WatchSummary } from "@/lib/availability";
import { formatRegion } from "@/lib/formatters";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";

/**
 * "Where to watch" panel (streaming / rent / buy) for the visitor's region.
 * Provider data comes from JustWatch via TMDB, which requires attribution.
 */
export async function WatchProviders({ summary }: { summary: WatchSummary | null }) {
  if (!summary) return null;
  const { locale, dict } = await getI18n();
  const t = dict.watch;
  const region = formatRegion(summary.region, locale);

  return (
    <section aria-labelledby="watch-heading" className="space-y-3">
      <h2
        id="watch-heading"
        className="flex items-center gap-2 text-sm font-semibold text-white"
      >
        <MonitorPlay className="h-4 w-4 text-primary" aria-hidden="true" />
        {t.title}
      </h2>

      {summary.groups.length === 0 ? (
        <p className="text-sm text-muted">{fmt(t.unavailable, { region })}</p>
      ) : (
        <>
          <p className="text-xs text-subtle">{fmt(t.region, { region })}</p>
          {summary.groups.map((group) => (
            <div key={group.kind}>
              <h3 className="mb-2 text-xs font-medium tracking-wide text-subtle uppercase">
                {t[group.kind === "flatrate" ? "stream" : group.kind]}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {group.providers.map((provider) => (
                  <li key={provider.id} title={provider.name}>
                    <span className="relative block h-10 w-10 overflow-hidden rounded-lg bg-surface-elevated ring-1 ring-white/10">
                      <TmdbImage
                        path={provider.logoPath}
                        kind="logo"
                        maxSize="w185"
                        alt={provider.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-subtle">
        <span>{t.attribution}</span>
        {summary.link && (
          <a
            href={summary.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-muted hover:text-white"
          >
            {t.allOptions}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span className="sr-only">{dict.common.opensNewTab}</span>
          </a>
        )}
      </div>
    </section>
  );
}
