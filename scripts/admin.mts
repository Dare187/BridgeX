/**
 * For the person who runs BridgeX. Needs DATABASE_URL.
 *   npm run make-team -- ada@example.com                        lets an existing account open the team area
 *   npm run reset-link -- ada@example.com https://your-address  makes a one-hour link to choose a new password
 */
import pg from "pg";
import { hashToken, newToken } from "../src/lib/secrets";

const [job, rawEmail, site] = process.argv.slice(2);
const email = rawEmail?.toLowerCase();
const stop = (why: string): never => {
  console.error(why);
  process.exit(1);
};
if (!process.env.DATABASE_URL) stop("Set DATABASE_URL first.");
if (!email) stop("Add the person's email address.");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const { rows } = await db.query("SELECT id FROM users WHERE email = $1", [email]);
if (!rows.length) stop(`No account uses ${email}.`);
if (job === "make-team") {
  await db.query("UPDATE users SET team = true WHERE id = $1", [rows[0].id]);
  console.log(`${email} can now open the team area.`);
} else if (job === "reset-link") {
  if (!site?.startsWith("http")) stop("Add the site address, such as https://bridgex.example.");
  const token = newToken();
  await db.query("DELETE FROM resets WHERE user_id = $1", [rows[0].id]);
  await db.query("INSERT INTO resets (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [hashToken(token), rows[0].id, new Date(Date.now() + 3_600_000).toISOString()]);
  console.log(`Send this to ${email} privately. It works once, for an hour:\n${new URL(`/reset?token=${token}`, site)}`);
} else stop("Choose make-team or reset-link.");
await db.end();
