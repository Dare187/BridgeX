import { boolean, integer, jsonb, pgTable, primaryKey, text } from "drizzle-orm/pg-core";

const owner = () => text("user_id").notNull().references(() => users.id, { onDelete: "cascade" });

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  adult: boolean("adult").notNull(),
  /** For under-18s: the parent or guardian who agreed. */
  guardianName: text("guardian_name"),
  /** Can open the team area. Set only with `npm run make-team`. */
  team: boolean("team").notNull().default(false),
  /** What helps this person (ids from needs.ts). Never a diagnosis. Null until they agree to save it. */
  needs: jsonb("needs").$type<string[]>(),
  needsNote: text("needs_note"),
  needsAgreedAt: text("needs_agreed_at"),
  /** Show those answers on the work profile. Off unless the person turns it on. */
  shareNeeds: boolean("share_needs").notNull().default(false),
  minutesPerDay: integer("minutes_per_day").notNull().default(60),
  failedSignIns: integer("failed_sign_ins").notNull().default(0),
  lockedUntil: text("locked_until"),
  createdAt: text("created_at").notNull(),
});
export type User = typeof users.$inferSelect;

export type Flash = { errors?: Record<string, string>; values?: Record<string, string[]>; notice?: string; form?: string };

/** One per browser. user_id is empty while someone is signed out. `flash` carries one message to the next page. */
export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  flash: jsonb("flash").$type<Flash>(),
  expiresAt: text("expires_at").notNull(),
});

export const resets = pgTable("resets", {
  tokenHash: text("token_hash").primaryKey(),
  userId: owner(),
  expiresAt: text("expires_at").notNull(),
});

export const stories = pgTable("stories", {
  id: text("id").primaryKey(),
  userId: owner(),
  area: text("area").notNull(),
  body: text("body").notNull(),
  createdAt: text("created_at").notNull(),
});

export const skills = pgTable("skills", {
  id: text("id").primaryKey(),
  userId: owner(),
  storyId: text("story_id").references(() => stories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  /** Words copied from the story. Empty when the person added the skill themselves. */
  quote: text("quote"),
  status: text("status").$type<"new" | "kept" | "removed">().notNull(),
  createdAt: text("created_at").notNull(),
});
export type Skill = typeof skills.$inferSelect;

export const routesStarted = pgTable(
  "routes_started",
  { userId: owner(), routeId: text("route_id").notNull(), startedAt: text("started_at").notNull() },
  (t) => [primaryKey({ columns: [t.userId, t.routeId] })],
);

export const stepsDone = pgTable(
  "steps_done",
  { userId: owner(), routeId: text("route_id").notNull(), stepId: text("step_id").notNull(), note: text("note").notNull(), link: text("link"), doneAt: text("done_at").notNull() },
  (t) => [primaryKey({ columns: [t.userId, t.routeId, t.stepId] })],
);

export const barriers = pgTable("barriers", {
  id: text("id").primaryKey(),
  userId: owner(),
  place: text("place").notNull(),
  what: text("what").notNull(),
  using: text("using").notNull().default(""),
  status: text("status").$type<"new" | "working" | "solved">().notNull().default("new"),
  reply: text("reply").notNull().default(""),
  createdAt: text("created_at").notNull(),
});
export type Barrier = typeof barriers.$inferSelect;

export const opportunities = pgTable("opportunities", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  org: text("org").notNull(),
  kind: text("kind").notNull(),
  mode: text("mode").notNull(),
  place: text("place").notNull(),
  about: text("about").notNull(),
  skills: jsonb("skills").$type<string[]>().notNull(),
  /** Plain facts about access: steps, lifts, software, interviews, adjustments. */
  access: text("access").notNull(),
  applyUrl: text("apply_url"),
  applyHow: text("apply_how").notNull(),
  deadline: text("deadline"),
  adultOnly: boolean("adult_only").notNull(),
  open: boolean("open").notNull().default(true),
  createdAt: text("created_at").notNull(),
});
export type Opportunity = typeof opportunities.$inferSelect;

export const interests = pgTable(
  "interests",
  { userId: owner(), opportunityId: text("opportunity_id").notNull().references(() => opportunities.id, { onDelete: "cascade" }), state: text("state").$type<"saved" | "applied">().notNull(), at: text("at").notNull() },
  (t) => [primaryKey({ columns: [t.userId, t.opportunityId] })],
);

export const earnings = pgTable("earnings", {
  id: text("id").primaryKey(),
  userId: owner(),
  what: text("what").notNull(),
  who: text("who").notNull(),
  kind: text("kind").notNull(),
  startedOn: text("started_on").notNull(),
  /** The person agreed to be counted, without their name, in the pilot total. */
  countMe: boolean("count_me").notNull(),
  createdAt: text("created_at").notNull(),
});
