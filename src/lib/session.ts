import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "./db";
import { sessions, users, type Flash, type User } from "./schema";
import { hashToken, newToken } from "./secrets";

const COOKIE = "bx_session";
const DAY = 86_400_000;

const current = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select()
    .from(sessions)
    .leftJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date().toISOString())));
  return row ? { hash: row.sessions.tokenHash, flash: row.sessions.flash, user: row.users } : null;
});

export const getUser = async (): Promise<User | null> => (await current())?.user ?? null;

export async function requireUser(here: string): Promise<User> {
  return (await getUser()) ?? redirect(`/signin?next=${encodeURIComponent(here)}`);
}

export async function requireTeam(): Promise<User> {
  const user = await getUser();
  return user?.team ? user : notFound();
}

/** The message left by the last form, shown once. Cached, so the page title and the page body see the same one. */
export const getFlash = cache(async (): Promise<Flash> => {
  const s = await current();
  if (!s?.flash) return {};
  await (await getDb()).update(sessions).set({ flash: null }).where(eq(sessions.tokenHash, s.hash));
  return s.flash;
});

/** Start a new session. Signing in always makes a new token, so an old one can't be reused. */
export async function startSession(userId: string | null, flash: Flash | null = null) {
  const db = await getDb();
  const old = (await cookies()).get(COOKIE)?.value;
  if (old) await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(old)));
  const token = newToken();
  const life = userId ? 30 * DAY : DAY / 24;
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId, flash, expiresAt: new Date(Date.now() + life).toISOString() });
  const https = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: https, path: "/", maxAge: life / 1000 });
}

export async function leaveFlash(flash: Flash) {
  const s = await current();
  if (s) await (await getDb()).update(sessions).set({ flash }).where(eq(sessions.tokenHash, s.hash));
  else await startSession(null, flash);
}

export async function endSession() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) await (await getDb()).delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  (await cookies()).delete(COOKIE);
}

/** A path inside BridgeX, or the fallback. Stops links that would send someone to another site. */
export const localPath = (p: string | null | undefined, fallback: string) => (p && /^\/(?![/\\])[^\\\s]*$/.test(p) ? p : fallback);
