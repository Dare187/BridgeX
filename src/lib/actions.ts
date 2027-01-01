import "server-only";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { z } from "zod";
import { getDb } from "./db";
import { areas, findSkills } from "./find-skills";
import { FIT_COOKIE, fitOptions, readFit, writeFit, type FitKey } from "./fit";
import { needs } from "./needs";
import { today } from "./labels";
import { findRoute, minutesChoices, nextStep } from "./routes";
import { barriers, earnings, interests, opportunities, resets, routesStarted, sessions, skills, stepsDone, stories, users, type User } from "./schema";
import { checkPassword, hashPassword, hashToken, newId } from "./secrets";
import { endSession, localPath, startSession } from "./session";

/** Problems with what someone typed, by field name. The page shows them again with every answer still in place. */
export class FormProblem extends Error {
  constructor(public errors: Record<string, string>) {
    super("form problem");
  }
}

export type Result = { to: string; notice?: string };
type Ctx = { form: FormData; user: User };
type Action = { who: "anyone" | "user" | "team"; run: (c: Ctx) => Promise<Result> };

const now = () => new Date().toISOString();
const get = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const on = (f: FormData, k: string) => f.get(k) === "yes";

function check<T extends z.ZodType>(schema: T, form: FormData): z.output<T> {
  const r = schema.safeParse(Object.fromEntries([...form.keys()].map((k) => [k, get(form, k)])));
  if (r.success) return r.data;
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) errors[String(i.path[0])] ??= i.message;
  throw new FormProblem(errors);
}

const words = (min: number, max: number, empty: string) => z.string({ error: empty }).min(min, empty).max(max, `Keep this under ${max.toLocaleString("en")} characters`);
const oneOf = (list: readonly string[], message: string) => z.string({ error: message }).refine((v) => list.includes(v), message);
const maybeLink = z.string().max(600, "That link is too long").default("").refine((v) => !v || /^https:\/\/[^\s/@]+\.[^\s@]+$/.test(v), "Use a full link that starts with https://");
const password = z.string({ error: "Enter a password" }).min(10, "Use at least 10 characters. A short sentence works well").max(200, "Use fewer than 200 characters");
const realDate = (v: string) => {
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};
const day = (empty: string) => z.string({ error: empty }).regex(/^\d{4}-\d{2}-\d{2}$/, empty).refine(realDate, "Enter a real date");

export const workKinds = ["Full-time job", "Part-time job", "Freelance or contract", "Internship", "Scholarship", "Training", "Grant or competition"] as const;
export const paidKinds = ["Full-time job", "Part-time job", "Freelance or contract", "Paid internship", "My own business"] as const;
export const modes = ["Remote", "In person", "Remote and in person"] as const;

const join = z
  .object({
    name: words(1, 60, "Enter the name you like to be called"),
    email: z.string({ error: "Enter your email address" }).max(200).toLowerCase().pipe(z.email("Enter an email address, like ada@example.com")),
    password,
    age: oneOf(["adult", "minor"], "Choose your age group"),
    guardian: z.string().max(80).default(""),
    guardianAgrees: z.string().default(""),
  })
  .superRefine((v, c) => {
    if (v.age !== "minor") return;
    if (v.guardian.length < 2) c.addIssue({ code: "custom", path: ["guardian"], message: "Enter your parent's or guardian's name" });
    if (v.guardianAgrees !== "yes") c.addIssue({ code: "custom", path: ["guardianAgrees"], message: "Your parent or guardian needs to agree before you join" });
  });

const opportunity = z.object({
  title: words(3, 120, "Enter a title"),
  org: words(2, 120, "Enter who is offering it"),
  kind: oneOf(workKinds, "Choose what kind it is"),
  mode: oneOf(modes, "Choose where it happens"),
  place: words(2, 80, "Enter a place, or 'Anywhere in Nigeria'"),
  about: words(20, 1500, "Describe it in at least 20 characters"),
  skills: words(2, 300, "Enter at least one skill, with commas between them"),
  access: words(10, 1000, "Say what you know about access. If you haven't asked yet, say so"),
  applyHow: words(5, 600, "Say how to apply"),
  applyUrl: maybeLink,
  deadline: z.union([z.literal(""), day("Enter a real date")]).default(""),
});

export const actions: Record<string, Action> = {
  fit: {
    who: "anyone",
    async run({ form }) {
      const picked = Object.fromEntries((Object.keys(fitOptions) as FitKey[]).map((k) => [k, get(form, k)]));
      const fit = readFit(new URLSearchParams(picked).toString());
      (await cookies()).set(FIT_COOKIE, writeFit(fit), { path: "/", maxAge: 31_536_000, sameSite: "lax" });
      return { to: localPath(get(form, "back"), "/fit"), notice: "Saved on this device." };
    },
  },
  join: {
    who: "anyone",
    async run({ form }) {
      const v = check(join, form);
      const id = newId();
      const made = await (await getDb())
        .insert(users)
        .values({ id, email: v.email, name: v.name, passwordHash: await hashPassword(v.password), adult: v.age === "adult", guardianName: v.age === "minor" ? v.guardian : null, createdAt: now() })
        .onConflictDoNothing()
        .returning({ id: users.id });
      if (!made.length) throw new FormProblem({ email: "There is already an account with this email. Sign in instead" });
      await startSession(id);
      return { to: localPath(get(form, "next"), "/today"), notice: `Welcome, ${v.name}. Your account is ready.` };
    },
  },
  signin: {
    who: "anyone",
    async run({ form }) {
      const db = await getDb();
      const wrong = new FormProblem({ email: "That email and password don't match. Check both and try again" });
      const [u] = await db.select().from(users).where(eq(users.email, get(form, "email").toLowerCase()));
      const given = get(form, "password").slice(0, 200);
      if (!u) {
        await hashPassword(given); // the same wait either way, so nobody can test which emails have accounts
        throw wrong;
      }
      if (u.lockedUntil && u.lockedUntil > now()) throw new FormProblem({ email: "Too many tries. Wait 15 minutes, then try again" });
      if (!(await checkPassword(given, u.passwordHash))) {
        const fails = u.failedSignIns + 1;
        await db.update(users).set(fails >= 5 ? { failedSignIns: 0, lockedUntil: new Date(Date.now() + 900_000).toISOString() } : { failedSignIns: fails }).where(eq(users.id, u.id));
        throw wrong;
      }
      await db.update(users).set({ failedSignIns: 0, lockedUntil: null }).where(eq(users.id, u.id));
      await startSession(u.id);
      return { to: localPath(get(form, "next"), "/today") };
    },
  },
  signout: { who: "anyone", run: async () => (await endSession(), { to: "/" }) },
  reset: {
    who: "anyone",
    async run({ form }) {
      const v = check(z.object({ password, token: z.string().default("") }), form);
      const db = await getDb();
      const [r] = await db.delete(resets).where(and(eq(resets.tokenHash, hashToken(v.token)), gt(resets.expiresAt, now()))).returning();
      if (!r) throw new FormProblem({ password: "This link has been used or is too old. Ask the BridgeX team for a new one" });
      await db.update(users).set({ passwordHash: await hashPassword(v.password), failedSignIns: 0, lockedUntil: null }).where(eq(users.id, r.userId));
      await db.delete(sessions).where(eq(sessions.userId, r.userId));
      return { to: "/signin", notice: "Your password is changed. Sign in with the new one." };
    },
  },

  "add-story": {
    who: "user",
    async run({ form, user }) {
      const v = check(z.object({ area: oneOf(areas.map((a) => a.id), "Choose what your story is about"), body: words(20, 3000, "Write at least a sentence about what you did") }), form);
      const db = await getDb();
      const storyId = newId();
      const have = new Set((await db.select({ n: skills.name }).from(skills).where(eq(skills.userId, user.id))).map((s) => s.n.toLowerCase()));
      const found = findSkills(v.body).filter((f) => !have.has(f.name.toLowerCase()));
      await db.insert(stories).values({ id: storyId, userId: user.id, area: v.area, body: v.body, createdAt: now() });
      if (found.length) await db.insert(skills).values(found.map((f) => ({ id: newId(), userId: user.id, storyId, name: f.name, quote: f.quote, status: "new" as const, createdAt: now() })));
      return found.length
        ? { to: "/discover/skills", notice: `Story saved. We found ${found.length} ${found.length === 1 ? "skill" : "skills"} to check.` }
        : { to: "/discover/skills", notice: "Story saved. We didn't find a new skill in it, but you can add one yourself below." };
    },
  },
  "delete-story": {
    who: "user",
    async run({ form, user }) {
      await (await getDb()).delete(stories).where(and(eq(stories.id, get(form, "id")), eq(stories.userId, user.id)));
      return { to: "/discover", notice: "Story deleted, with the skills we found in it." };
    },
  },
  "sort-skills": {
    who: "user",
    async run({ form, user }) {
      const db = await getDb();
      const waiting = await db.select().from(skills).where(and(eq(skills.userId, user.id), eq(skills.status, "new")));
      const errors: Record<string, string> = {};
      const picks = waiting.map((s) => ({ s, keep: get(form, `keep-${s.id}`), name: get(form, `name-${s.id}`).slice(0, 60) || s.name }));
      for (const p of picks) if (!["yes", "no"].includes(p.keep)) errors[`keep-${p.s.id}`] = `Choose yes or no for ${p.s.name}`;
      if (Object.keys(errors).length) throw new FormProblem(errors);
      for (const p of picks) await db.update(skills).set({ status: p.keep === "yes" ? "kept" : "removed", name: p.name }).where(eq(skills.id, p.s.id));
      const kept = picks.filter((p) => p.keep === "yes").length;
      return { to: "/discover/skills", notice: `Saved. You kept ${kept} of ${picks.length}.` };
    },
  },
  "add-skill": {
    who: "user",
    async run({ form, user }) {
      const v = check(z.object({ skill: words(2, 60, "Enter a skill") }), form);
      await (await getDb()).insert(skills).values({ id: newId(), userId: user.id, name: v.skill, status: "kept", createdAt: now() });
      return { to: "/discover/skills", notice: `Added ${v.skill}.` };
    },
  },
  "remove-skill": {
    who: "user",
    async run({ form, user }) {
      const [s] = await (await getDb()).update(skills).set({ status: "removed" }).where(and(eq(skills.id, get(form, "id")), eq(skills.userId, user.id))).returning();
      return { to: "/discover/skills", notice: s ? `Removed ${s.name}.` : undefined };
    },
  },

  minutes: {
    who: "user",
    async run({ form, user }) {
      const v = check(z.object({ minutes: oneOf(minutesChoices.map(String), "Choose how long you have each day") }), form);
      await (await getDb()).update(users).set({ minutesPerDay: Number(v.minutes) }).where(eq(users.id, user.id));
      return { to: "/learn", notice: "Saved. The number of days on each route has changed to fit." };
    },
  },
  "start-route": {
    who: "user",
    async run({ form, user }) {
      const route = findRoute(get(form, "route"));
      if (!route) return { to: "/learn" };
      await (await getDb()).insert(routesStarted).values({ userId: user.id, routeId: route.id, startedAt: now() }).onConflictDoNothing();
      return { to: `/learn/${route.id}/${route.steps[0].id}`, notice: `You've started ${route.name}. This is step 1.` };
    },
  },
  "finish-step": {
    who: "user",
    async run({ form, user }) {
      const route = findRoute(get(form, "route"));
      const step = route?.steps.find((s) => s.id === get(form, "step"));
      if (!route || !step) return { to: "/learn" };
      const db = await getDb();
      const [started] = await db.select().from(routesStarted).where(and(eq(routesStarted.userId, user.id), eq(routesStarted.routeId, route.id)));
      const done = new Set((await db.select().from(stepsDone).where(and(eq(stepsDone.userId, user.id), eq(stepsDone.routeId, route.id)))).map((d) => d.stepId));
      if (!started || (nextStep(route, done)?.id !== step.id && !done.has(step.id))) return { to: `/learn/${route.id}`, notice: "Finish the earlier steps first." };
      const v = check(
        z.object({ note: words(20, 4000, "Write at least a sentence about what you did"), link: maybeLink, answer: oneOf(step.options.map((_, i) => String(i)), "Answer the quick question") }),
        form,
      );
      if (Number(v.answer) !== step.answer) throw new FormProblem({ answer: "That's not the best answer. Look at the lesson again and choose another" });
      await db
        .insert(stepsDone)
        .values({ userId: user.id, routeId: route.id, stepId: step.id, note: v.note, link: v.link || null, doneAt: now() })
        .onConflictDoUpdate({ target: [stepsDone.userId, stepsDone.routeId, stepsDone.stepId], set: { note: v.note, link: v.link || null } });
      const next = nextStep(route, done.add(step.id));
      return next
        ? { to: `/learn/${route.id}/${next.id}`, notice: `Step done. ${step.because} This is your next step.` }
        : { to: `/learn/${route.id}`, notice: `You finished ${route.name}. ${step.because}` };
    },
  },

  needs: {
    who: "user",
    async run({ form, user }) {
      const picked = form.getAll("needs").map(String).filter((n) => needs.some((x) => x.id === n));
      const errors: Record<string, string> = {};
      if (!picked.length) errors.needs = "Choose at least one, or 'Nothing in particular'";
      if (!on(form, "agree")) errors.agree = "Tick the box to let BridgeX save these answers. You can also leave this page without saving";
      if (Object.keys(errors).length) throw new FormProblem(errors);
      await (await getDb())
        .update(users)
        .set({ needs: picked, needsNote: get(form, "note").slice(0, 600) || null, needsAgreedAt: now(), shareNeeds: on(form, "share") })
        .where(eq(users.id, user.id));
      return { to: "/tools", notice: "Saved. These tools fit what you told us." };
    },
  },
  "forget-needs": {
    who: "user",
    async run({ user }) {
      await (await getDb()).update(users).set({ needs: null, needsNote: null, needsAgreedAt: null, shareNeeds: false }).where(eq(users.id, user.id));
      return { to: "/tools", notice: "Deleted. BridgeX no longer has those answers." };
    },
  },
  "report-barrier": {
    who: "user",
    async run({ form, user }) {
      const v = check(z.object({ place: words(2, 200, "Say where it happened"), what: words(10, 2000, "Say what went wrong, in at least 10 characters"), using: z.string().max(200).default("") }), form);
      await (await getDb()).insert(barriers).values({ id: newId(), userId: user.id, ...v, createdAt: now() });
      return { to: "/barriers", notice: "Thank you. The team can see it, and any reply will show here." };
    },
  },

  interest: {
    who: "user",
    async run({ form, user }) {
      const id = get(form, "id");
      const state = get(form, "state");
      const db = await getDb();
      const mine = and(eq(interests.userId, user.id), eq(interests.opportunityId, id));
      const [o] = await db.select().from(opportunities).where(eq(opportunities.id, id));
      if (!o) return { to: "/work" };
      if (state === "none") await db.delete(interests).where(mine);
      else if (state === "saved" || state === "applied")
        await db.insert(interests).values({ userId: user.id, opportunityId: id, state, at: now() }).onConflictDoUpdate({ target: [interests.userId, interests.opportunityId], set: { state, at: now() } });
      return { to: `/work/${id}`, notice: state === "applied" ? "Marked as applied. Good luck!" : state === "saved" ? "Saved to your list." : "Taken off your list." };
    },
  },
  earn: {
    who: "user",
    async run({ form, user }) {
      const v = check(
        z.object({
          what: words(2, 120, "Say what the work is"),
          who: words(2, 120, "Say who pays you. 'A private client' is fine"),
          kind: oneOf(paidKinds, "Choose what kind of work it is"),
          startedOn: day("Enter the date you started").refine((d) => d <= today(), "Enter a date that has already passed"),
        }),
        form,
      );
      await (await getDb()).insert(earnings).values({ id: newId(), userId: user.id, ...v, countMe: on(form, "countMe"), createdAt: now() });
      return { to: "/earn", notice: "Recorded. Well done." };
    },
  },
  "delete-earning": {
    who: "user",
    async run({ form, user }) {
      await (await getDb()).delete(earnings).where(and(eq(earnings.id, get(form, "id")), eq(earnings.userId, user.id)));
      return { to: "/earn", notice: "Deleted." };
    },
  },
  "delete-account": {
    who: "user",
    async run({ form, user }) {
      if (!on(form, "sure")) throw new FormProblem({ sure: "Tick the box to confirm that you want to delete everything" });
      await (await getDb()).delete(users).where(eq(users.id, user.id));
      await endSession();
      return { to: "/", notice: "Your account and everything in it is deleted." };
    },
  },

  "save-opportunity": {
    who: "team",
    async run({ form }) {
      const { skills: list, applyUrl, deadline, ...v } = check(opportunity, form);
      const row = { ...v, skills: list.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10), applyUrl: applyUrl || null, deadline: deadline || null, adultOnly: on(form, "adultOnly"), open: !on(form, "closed") };
      const db = await getDb();
      const id = get(form, "id");
      if (id) await db.update(opportunities).set(row).where(eq(opportunities.id, id));
      else await db.insert(opportunities).values({ id: newId(), ...row, createdAt: now() });
      return { to: "/team", notice: `Saved ${v.title}.` };
    },
  },
  "answer-barrier": {
    who: "team",
    async run({ form }) {
      const v = check(z.object({ id: z.string(), status: oneOf(["new", "working", "solved"], "Choose a status"), reply: z.string().max(1000).default("") }), form);
      await (await getDb()).update(barriers).set({ status: v.status as "new", reply: v.reply }).where(eq(barriers.id, v.id));
      return { to: "/team/barriers", notice: "Saved. The person who reported it can see your reply." };
    },
  },
};

/** Clears sessions and reset links that have run out, so the tables stay small. */
export async function sweep() {
  const db = await getDb();
  await db.delete(sessions).where(lt(sessions.expiresAt, now()));
  await db.delete(resets).where(lt(resets.expiresAt, now()));
}
