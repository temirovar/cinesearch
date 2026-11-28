import { Link } from "@/components/i18n/LocalizedLink";
import { Users } from "lucide-react";

import { PersonCard } from "@/components/person/PersonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { CrewMember } from "@/lib/credits";
import type { CastCredit } from "@/types/tmdb";

const CAST_GRID =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6";

export function CastGrid({
  cast,
  emptyLabel,
}: {
  cast: CastCredit[];
  emptyLabel: string;
}) {
  if (cast.length === 0) {
    return <EmptyState compact icon={Users} title={emptyLabel} />;
  }
  return (
    <ul className={CAST_GRID}>
      {cast.map((member) => (
        <li key={member.credit_id}>
          <PersonCard
            id={member.id}
            name={member.name}
            profilePath={member.profile_path}
            subtitle={member.character || undefined}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 15vw"
          />
        </li>
      ))}
    </ul>
  );
}

/** Crew grouped by department (Directing, Writing, Production, ...). */
export function CrewList({
  groups,
  emptyLabel,
}: {
  groups: { title: string; members: CrewMember[] }[];
  emptyLabel: string;
}) {
  if (groups.length === 0) {
    return <EmptyState compact icon={Users} title={emptyLabel} />;
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">
            {group.title}
          </h3>
          <ul className="space-y-2">
            {group.members.map((member) => (
              <li
                key={member.id}
                className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-2"
              >
                <Link
                  href={`/person/${member.id}`}
                  className="font-medium text-white hover:underline"
                >
                  {member.name}
                </Link>
                <span className="text-right text-xs text-muted">
                  {member.jobs.join(", ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Inline, comma-separated person links (used for directors, writers, creators). */
export function PeopleLinks({
  people,
  limit = 3,
}: {
  people: { id: number; name: string }[];
  limit?: number;
}) {
  const visible = people.slice(0, limit);
  return (
    <>
      {visible.map((person, index) => (
        <span key={person.id}>
          <Link href={`/person/${person.id}`} className="hover:underline">
            {person.name}
          </Link>
          {index < visible.length - 1 && ", "}
        </span>
      ))}
    </>
  );
}
