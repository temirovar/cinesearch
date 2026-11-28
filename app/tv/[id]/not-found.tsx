import { Tv, Search } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getI18n } from "@/lib/i18n/server";

export default async function TVNotFound() {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-32 pb-16">
      <EmptyState
        as="h1"
        icon={Tv}
        title={dict.meta.tvNotFound}
        description={dict.errors.tvNotFoundText}
        action={
          <>
            <ButtonLink
              href="/search?type=tv"
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            >
              {dict.errors.searchTv}
            </ButtonLink>
            <ButtonLink href="/discover?type=tv" variant="secondary">
              {dict.library.browseTv}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
