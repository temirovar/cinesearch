import { Film, Search } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getI18n } from "@/lib/i18n/server";

export default async function MovieNotFound() {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-32 pb-16">
      <EmptyState
        as="h1"
        icon={Film}
        title={dict.meta.movieNotFound}
        description={dict.errors.movieNotFoundText}
        action={
          <>
            <ButtonLink
              href="/search"
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            >
              {dict.errors.searchMovies}
            </ButtonLink>
            <ButtonLink href="/discover?type=movie" variant="secondary">
              {dict.library.browseMovies}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
