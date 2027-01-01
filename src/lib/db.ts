import "server-only";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const U = "user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE";

/** Each entry runs once, in order. Never edit one that has been released: add a new one at the end. */
const changes: string[][] = [
  [
    `CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, adult BOOLEAN NOT NULL,
      guardian_name TEXT, team BOOLEAN NOT NULL DEFAULT false, needs JSONB, needs_note TEXT, needs_agreed_at TEXT, share_needs BOOLEAN NOT NULL DEFAULT false,
      minutes_per_day INTEGER NOT NULL DEFAULT 60, failed_sign_ins INTEGER NOT NULL DEFAULT 0, locked_until TEXT, created_at TEXT NOT NULL)`,
    `CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id) ON DELETE CASCADE, flash JSONB, expires_at TEXT NOT NULL)`,
    `CREATE TABLE resets (token_hash TEXT PRIMARY KEY, ${U}, expires_at TEXT NOT NULL)`,
    `CREATE TABLE stories (id TEXT PRIMARY KEY, ${U}, area TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL)`,
    `CREATE TABLE skills (id TEXT PRIMARY KEY, ${U}, story_id TEXT REFERENCES stories(id) ON DELETE CASCADE, name TEXT NOT NULL, quote TEXT, status TEXT NOT NULL, created_at TEXT NOT NULL)`,
    `CREATE TABLE routes_started (${U}, route_id TEXT NOT NULL, started_at TEXT NOT NULL, PRIMARY KEY (user_id, route_id))`,
    `CREATE TABLE steps_done (${U}, route_id TEXT NOT NULL, step_id TEXT NOT NULL, note TEXT NOT NULL, link TEXT, done_at TEXT NOT NULL, PRIMARY KEY (user_id, route_id, step_id))`,
    `CREATE TABLE barriers (id TEXT PRIMARY KEY, ${U}, place TEXT NOT NULL, what TEXT NOT NULL, "using" TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', reply TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
    `CREATE TABLE opportunities (id TEXT PRIMARY KEY, title TEXT NOT NULL, org TEXT NOT NULL, kind TEXT NOT NULL, mode TEXT NOT NULL, place TEXT NOT NULL, about TEXT NOT NULL,
      skills JSONB NOT NULL, access TEXT NOT NULL, apply_url TEXT, apply_how TEXT NOT NULL, deadline TEXT, adult_only BOOLEAN NOT NULL, open BOOLEAN NOT NULL DEFAULT true, created_at TEXT NOT NULL)`,
    `CREATE TABLE interests (${U}, opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE, state TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (user_id, opportunity_id))`,
    `CREATE TABLE earnings (id TEXT PRIMARY KEY, ${U}, what TEXT NOT NULL, who TEXT NOT NULL, kind TEXT NOT NULL, started_on TEXT NOT NULL, count_me BOOLEAN NOT NULL, created_at TEXT NOT NULL)`,
    ...["sessions", "stories", "skills", "barriers", "earnings"].map((t) => `CREATE INDEX ${t}_user ON ${t} (user_id)`),
  ],
];

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();
  let db: Db;
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    db = drizzle(new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10_000 }), { schema }) as unknown as Db;
  } else if (process.env.VERCEL) {
    // Vercel can't keep a local database. Settings reach a deployment only when it is made, so a new one needs a redeploy.
    throw new Error("DATABASE_URL is not set for this deployment. Connect the database to this project in Vercel, then redeploy.");
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const dir = process.env.LOCAL_DB ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "db");
    if (!dir.includes("://")) await mkdir(dir, { recursive: true });
    db = drizzle(new PGlite(dir), { schema }) as unknown as Db;
  }
  await db.transaction(async (tx) => {
    // Two servers starting together must not both create the tables.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(510227)`);
    await tx.execute(sql`CREATE TABLE IF NOT EXISTS db_changes (n INTEGER PRIMARY KEY)`);
    const { rows } = (await tx.execute(sql`SELECT count(*)::int AS n FROM db_changes`)) as unknown as { rows: Array<{ n: number }> };
    for (let i = Number(rows[0].n); i < changes.length; i++) {
      for (const s of changes[i]) await tx.execute(sql.raw(s));
      await tx.execute(sql`INSERT INTO db_changes (n) VALUES (${i})`);
    }
  });
  return db;
}

const store = globalThis as unknown as { bridgexDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.bridgexDb ??= open().catch((e) => {
    store.bridgexDb = undefined;
    throw e;
  });
  return store.bridgexDb;
}
