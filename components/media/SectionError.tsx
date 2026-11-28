import { ErrorState } from "@/components/ui/ErrorState";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { fmt } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";

/** Compact inline error for an optional section of a detail page. */
export async function SectionError({
  what,
}: {
  what: keyof Dictionary["detail"]["what"];
}) {
  const { dict } = await getI18n();
  return (
    <ErrorState
      compact
      title={fmt(dict.detail.couldntLoad, { what: dict.detail.what[what] })}
      message={dict.detail.couldntLoadMessage}
    />
  );
}
