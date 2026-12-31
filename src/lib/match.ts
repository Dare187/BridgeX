import type { Opportunity } from "./schema";

const small = new Set(["and", "the", "for", "with", "basic", "skills", "skill", "good", "of", "in", "to"]);
const roots = (s: string) =>
  s.toLowerCase().split(/[^a-z0-9+#]+/).filter((w) => w.length > 2 && !small.has(w)).map((w) => w.replace(/(ing|ers?|ed|es|s|e)$/, ""));

/** The person's skills that an opportunity asks for. Shown to them as the reason it appears first. */
export function matchingSkills(asked: string[], mine: string[]): string[] {
  const want = new Set(asked.flatMap(roots));
  return [...new Set(mine.filter((m) => roots(m).some((w) => want.has(w))))];
}

export function rank<T extends Opportunity>(list: T[], mine: string[], adult: boolean, today: string) {
  return list
    .filter((o) => o.open && (!o.deadline || o.deadline >= today) && (adult || !o.adultOnly))
    .map((o) => ({ o, why: matchingSkills(o.skills, mine) }))
    .sort((a, b) => b.why.length - a.why.length || b.o.createdAt.localeCompare(a.o.createdAt));
}
