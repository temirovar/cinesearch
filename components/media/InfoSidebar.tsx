import type { ReactNode } from "react";

import { Badge } from "@/components/ui/Badge";
import { TmdbImage } from "@/components/ui/TmdbImage";
import { getI18n } from "@/lib/i18n/server";
import type { Keyword, MediaType } from "@/types/tmdb";

export interface SidebarFact {
  label: string;
  value: ReactNode;
}

interface Company {
  id: number;
  name: string;
  logo_path: string | null;
}

interface InfoSidebarProps {
  facts: SidebarFact[];
  companies?: Company[];
  companiesLabel?: string;
  keywords?: Keyword[];
  /** Keyword badges link to Discover filtered by this media type. */
  mediaType: MediaType;
  links?: ReactNode;
  /** Extra panel at the top (e.g. where to watch). */
  children?: ReactNode;
}

/** "Additional info" column on movie / TV pages. */
export async function InfoSidebar({
  facts,
  companies = [],
  companiesLabel,
  keywords = [],
  mediaType,
  links,
  children,
}: InfoSidebarProps) {
  const { dict } = await getI18n();
  const visibleFacts = facts.filter(
    (fact) => fact.value !== null && fact.value !== undefined && fact.value !== "",
  );

  return (
    <aside
      aria-label={dict.detail.additionalInfo}
      className="space-y-6 rounded-xl border border-border bg-surface p-5"
    >
      {links && (
        <section>
          <h2 className="sr-only">{dict.detail.externalLinks}</h2>
          {links}
        </section>
      )}

      {children}

      <dl className="space-y-4">
        {visibleFacts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs font-medium tracking-wide text-subtle uppercase">
              {fact.label}
            </dt>
            <dd className="mt-0.5 text-sm text-white">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {companies.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-medium tracking-wide text-subtle uppercase">
            {companiesLabel ?? dict.detail.productionCompanies}
          </h2>
          <ul className="space-y-3">
            {companies.slice(0, 8).map((company) => (
              <li key={company.id} className="flex items-center gap-3">
                <span className="relative flex h-9 w-14 shrink-0 items-center justify-center rounded bg-white/90 p-1">
                  {company.logo_path ? (
                    <TmdbImage
                      path={company.logo_path}
                      kind="logo"
                      maxSize="w185"
                      alt=""
                      fill
                      sizes="56px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-black" aria-hidden="true">
                      {company.name.slice(0, 3).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="text-sm text-white">{company.name}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {keywords.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-medium tracking-wide text-subtle uppercase">
            {dict.detail.keywords}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {keywords.slice(0, 24).map((keyword) => (
              <li key={keyword.id}>
                <Badge href={`/discover?type=${mediaType}&keywords=${keyword.id}`}>
                  {keyword.name}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
