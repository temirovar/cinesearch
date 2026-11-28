"use client";

import { fmt } from "@/lib/i18n/format";
import { useI18n } from "@/providers/I18nProvider";
import type { PersonItem } from "@/types/media";

import { PersonCard } from "./PersonCard";

/** Person card for search results, with a localized department and known-for line. */
export function PersonResultCard({
  person,
  sizes,
}: {
  person: PersonItem;
  sizes?: string;
}) {
  const { dict } = useI18n();
  return (
    <PersonCard
      id={person.id}
      name={person.name}
      profilePath={person.profilePath}
      subtitle={
        person.department
          ? (dict.departments[person.department] ?? person.department)
          : undefined
      }
      detail={
        person.knownFor.length > 0
          ? fmt(dict.card.knownFor, { titles: person.knownFor.join(", ") })
          : undefined
      }
      sizes={sizes}
    />
  );
}
