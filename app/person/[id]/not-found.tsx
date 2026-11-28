import { UserX, Search } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getI18n } from "@/lib/i18n/server";

export default async function PersonNotFound() {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-32 pb-16">
      <EmptyState
        as="h1"
        icon={UserX}
        title={dict.meta.personNotFound}
        description={dict.errors.personNotFoundText}
        action={
          <>
            <ButtonLink
              href="/search?type=person"
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            >
              {dict.errors.searchPeople}
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
