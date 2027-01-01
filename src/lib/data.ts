import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "./db";
import { findRoute, nextStep, routes } from "./routes";
import { earnings, interests, opportunities, routesStarted, skills, stepsDone, stories, type User } from "./schema";

/** Everything BridgeX knows about one person's journey, read once per page. */
export const journey = cache(async (userId: string) => {
  const db = await getDb();
  const mine = <T extends { userId: typeof stories.userId }>(t: T) => eq(t.userId, userId);
  const [st, sk, started, done, saved, earned] = await Promise.all([
    db.select().from(stories).where(mine(stories)).orderBy(desc(stories.createdAt)),
    db.select().from(skills).where(eq(skills.userId, userId)).orderBy(skills.createdAt),
    db.select().from(routesStarted).where(eq(routesStarted.userId, userId)).orderBy(desc(routesStarted.startedAt)),
    db.select().from(stepsDone).where(eq(stepsDone.userId, userId)),
    db.select().from(interests).where(eq(interests.userId, userId)),
    db.select().from(earnings).where(eq(earnings.userId, userId)).orderBy(desc(earnings.startedOn)),
  ]);
  const doneIn = (routeId: string) => new Set(done.filter((d) => d.routeId === routeId).map((d) => d.stepId));
  const active = started.flatMap((s) => findRoute(s.routeId) ?? []).map((route) => ({ route, done: doneIn(route.id), next: nextStep(route, doneIn(route.id)) }));
  const kept = sk.filter((s) => s.status === "kept");
  const finished = active.filter((a) => !a.next).map((a) => a.route);
  return {
    stories: st, skills: sk, kept, unsorted: sk.filter((s) => s.status === "new"), active, finished, steps: done, saved, earned, doneIn,
    /** Used to match work: skills the person kept, and what they finished learning. */
    skillNames: [...new Set([...kept.map((s) => s.name), ...finished.flatMap((r) => r.skills)])],
  };
});
export type Journey = Awaited<ReturnType<typeof journey>>;

export const allOpportunities = async () => (await getDb()).select().from(opportunities).orderBy(desc(opportunities.createdAt));
export const oneOpportunity = async (id: string) => (await (await getDb()).select().from(opportunities).where(and(eq(opportunities.id, id))))[0] ?? null;

export type Stage = { id: string; name: string; does: string; href: string; now: string; done: boolean };

export function stages(user: User, j: Journey): Stage[] {
  const steps = j.active.reduce((n, a) => n + a.done.size, 0);
  const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
  return [
    { id: "discover", name: "Discover", does: "Find the skills in what you've already done.", href: "/discover", now: j.kept.length ? `${many(j.kept.length, "skill")} kept` : j.unsorted.length ? `${many(j.unsorted.length, "skill")} to check` : "Not started", done: j.kept.length > 0 },
    { id: "learn", name: "Learn", does: "Follow a route, one step at a time.", href: "/learn", now: j.active.length ? `${many(steps, "step")} done` : "Not started", done: j.finished.length > 0 },
    { id: "enable", name: "Enable", does: "Set up the tools that help you.", href: "/tools", now: user.needs ? "Set up" : "Not set up", done: !!user.needs },
    { id: "connect", name: "Connect", does: "See work and opportunities that fit.", href: "/work", now: j.saved.length ? `${many(j.saved.filter((s) => s.state === "applied").length, "application")}, ${j.saved.filter((s) => s.state === "saved").length} saved` : "Not started", done: j.saved.some((s) => s.state === "applied") },
    { id: "earn", name: "Earn", does: "Keep a record of paid work.", href: "/earn", now: j.earned.length ? many(j.earned.length, "piece of paid work", "pieces of paid work") : "Nothing recorded yet", done: j.earned.length > 0 },
  ];
}

export function whatNext(j: Journey): { title: string; why: string; button: string; href: string } {
  if (j.unsorted.length) return { title: "Check the skills we found", why: `We found ${j.unsorted.length} in your own words. You decide which ones are right.`, button: "Check my skills", href: "/discover/skills" };
  const going = j.active.find((a) => a.next);
  if (going) return { title: going.next!.title, why: `Your next step in ${going.route.name}. About ${going.next!.minutes} minutes.`, button: "Go to this step", href: `/learn/${going.route.id}/${going.next!.id}` };
  if (!j.stories.length && !j.active.length) return { title: "Tell us one thing you've done", why: "A job, a side hustle, helping at home: it all counts. A few sentences is enough.", button: "Start with a story", href: "/discover" };
  if (!j.active.length) return { title: "Choose something to learn", why: `There are ${routes.length} routes. Each one ends with work you can show.`, button: "See the routes", href: "/learn" };
  return { title: "Look for work that fits", why: "You've finished a route. See what matches your skills.", button: "See opportunities", href: "/work" };
}
