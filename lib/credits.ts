import type { CastCredit, CrewCredit } from "@/types/tmdb";

export interface CrewMember {
  id: number;
  name: string;
  profilePath: string | null;
  jobs: string[];
}

const WRITING_JOBS = new Set([
  "Screenplay",
  "Writer",
  "Story",
  "Novel",
  "Author",
  "Teleplay",
  "Characters",
  "Book",
]);
const PRODUCER_JOBS = new Set(["Producer", "Executive Producer"]);

/** Merge duplicate crew entries (same person, several jobs). */
function mergeCrew(entries: readonly CrewCredit[]): CrewMember[] {
  const byId = new Map<number, CrewMember>();
  for (const entry of entries) {
    const existing = byId.get(entry.id);
    if (existing) {
      if (!existing.jobs.includes(entry.job)) existing.jobs.push(entry.job);
    } else {
      byId.set(entry.id, {
        id: entry.id,
        name: entry.name,
        profilePath: entry.profile_path,
        jobs: [entry.job],
      });
    }
  }
  return [...byId.values()];
}

export function getDirectors(crew: readonly CrewCredit[]): CrewMember[] {
  return mergeCrew(crew.filter((member) => member.job === "Director"));
}

export function getWriters(crew: readonly CrewCredit[]): CrewMember[] {
  return mergeCrew(
    crew.filter(
      (member) => member.department === "Writing" || WRITING_JOBS.has(member.job),
    ),
  );
}

export function getProducers(crew: readonly CrewCredit[]): CrewMember[] {
  return mergeCrew(crew.filter((member) => PRODUCER_JOBS.has(member.job)));
}

export type CrewGroupKey = "directing" | "writing" | "production" | "cameraMusic";

const KEY_DEPARTMENTS: { key: CrewGroupKey; match: (member: CrewCredit) => boolean }[] = [
  { key: "directing", match: (member) => member.job === "Director" },
  { key: "writing", match: (member) => member.department === "Writing" },
  { key: "production", match: (member) => PRODUCER_JOBS.has(member.job) },
  {
    key: "cameraMusic",
    match: (member) =>
      ["Director of Photography", "Original Music Composer", "Music", "Editor"].includes(
        member.job,
      ),
  },
];

/** Crew grouped into the departments shown on the Cast & Crew tab. */
export function groupCrew(crew: readonly CrewCredit[], limitPerGroup = 12) {
  return KEY_DEPARTMENTS.map((department) => ({
    key: department.key,
    members: mergeCrew(crew.filter(department.match)).slice(0, limitPerGroup),
  })).filter((group) => group.members.length > 0);
}

/** Cast in billing order, without duplicate people. */
export function sortCast(cast: readonly CastCredit[], limit = 60): CastCredit[] {
  const seen = new Set<number>();
  return [...cast]
    .sort((a, b) => a.order - b.order)
    .filter((member) => (seen.has(member.id) ? false : (seen.add(member.id), true)))
    .slice(0, limit);
}
