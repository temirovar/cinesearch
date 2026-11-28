import type { ReactNode } from "react";

import { TmdbImage } from "@/components/ui/TmdbImage";
import { formatDate, yearsBetween } from "@/lib/formatters";
import { fmt, formatNumber, plural } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import type { PersonDetails } from "@/types/person";

import { Biography } from "./Biography";

interface PersonHeaderProps {
  person: PersonDetails;
  /** Today's date (YYYY-MM-DD), used for the age of living people. */
  today: string;
  creditCount: number;
  links?: ReactNode;
}

export async function PersonHeader({
  person,
  today,
  creditCount,
  links,
}: PersonHeaderProps) {
  const { locale, dict } = await getI18n();
  const t = dict.person;
  const age = person.birthday
    ? yearsBetween(person.birthday, person.deathday ?? today)
    : null;
  const department =
    dict.departments[person.known_for_department] ?? person.known_for_department;
  const gender = { 1: t.genders.female, 2: t.genders.male, 3: t.genders.nonBinary }[
    person.gender
  ];

  const facts: { label: string; value: string }[] = [
    { label: t.knownForDept, value: department },
    {
      label: t.knownCredits,
      value: creditCount > 0 ? formatNumber(creditCount, locale) : "",
    },
    { label: t.gender, value: gender ?? "" },
    {
      label: t.birthday,
      value: person.birthday
        ? `${formatDate(person.birthday, locale)}${
            age !== null && !person.deathday
              ? ` (${plural(locale, age, t.yearsOld)})`
              : ""
          }`
        : "",
    },
    {
      label: t.died,
      value: person.deathday
        ? `${formatDate(person.deathday, locale)}${age !== null ? ` (${plural(locale, age, t.aged)})` : ""}`
        : "",
    },
    { label: t.placeOfBirth, value: person.place_of_birth ?? "" },
  ].filter((fact) => fact.value);

  return (
    <section
      className="grid gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[300px_1fr]"
      aria-labelledby="person-name"
    >
      <div className="space-y-5">
        <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-xl bg-surface shadow-modal ring-1 ring-white/10 sm:w-56 md:w-full">
          <TmdbImage
            path={person.profile_path}
            kind="profile"
            maxSize="h632"
            alt={fmt(t.photoAlt, { name: person.name })}
            fill
            preload
            sizes="(max-width: 768px) 224px, 300px"
            className="object-cover"
          />
        </div>
        {links && <div className="flex justify-center md:justify-start">{links}</div>}
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-1">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs font-medium tracking-wide text-subtle uppercase">
                {fact.label}
              </dt>
              <dd className="mt-0.5 text-sm text-white">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="min-w-0">
        <h1
          id="person-name"
          className="text-[32px] leading-tight font-black tracking-tight text-white sm:text-5xl"
        >
          {person.name}
        </h1>
        {department && (
          <p className="mt-2 text-sm font-medium tracking-widest text-primary-text uppercase">
            {department}
          </p>
        )}
        <h2 className="mt-6 mb-3 text-xl font-bold text-white">{t.biography}</h2>
        <Biography text={person.biography ?? ""} name={person.name} />
      </div>
    </section>
  );
}
