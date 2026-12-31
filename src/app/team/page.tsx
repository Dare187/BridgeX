import { countDistinct, eq, sql } from "drizzle-orm";
import { Page, titled } from "@/components/page";
import { allOpportunities } from "@/lib/data";
import { getDb } from "@/lib/db";
import { dateText, today } from "@/lib/labels";
import { barriers, earnings, routesStarted, stepsDone, users } from "@/lib/schema";
import { requireTeam } from "@/lib/session";

export const generateMetadata = () => titled("Team");
const TARGET = 5;

export default async function Team() {
  await requireTeam();
  const db = await getDb();
  const one = async (q: Promise<Array<{ n: number }>>) => Number((await q)[0].n);
  const n = sql<number>`count(*)::int`;
  const [people, learning, steps, unsolved, paid, list] = await Promise.all([
    one(db.select({ n }).from(users).where(eq(users.team, false))),
    one(db.select({ n: countDistinct(routesStarted.userId) }).from(routesStarted)),
    one(db.select({ n }).from(stepsDone)),
    one(db.select({ n }).from(barriers).where(sql`${barriers.status} <> 'solved'`)),
    one(db.select({ n: countDistinct(earnings.userId) }).from(earnings).where(eq(earnings.countMe, true))),
    allOpportunities(),
  ]);
  return (
    <Page title="Team" lead="Pilot numbers, opportunities and reported problems.">
      <h2>People in paid work</h2>
      <p className="total">
        {paid} of {TARGET}
      </p>
      <p className="soft">Counts only people who agreed to be counted. The target is for April 2027.</p>
      <dl className="facts">
        <dt>Accounts</dt>
        <dd>{people}</dd>
        <dt>People who started a route</dt>
        <dd>{learning}</dd>
        <dt>Steps finished</dt>
        <dd>{steps}</dd>
      </dl>
      <h2>Reported problems</h2>
      <p>
        <a href="/team/barriers">
          {unsolved} not solved yet
        </a>
      </p>
      <h2>Opportunities</h2>
      <p className="go">
        <a className="button main" href="/team/opportunity">
          Add an opportunity
        </a>
      </p>
      <ul className="list">
        {list.map((o) => (
          <li key={o.id}>
            <h3>
              <a href={`/team/opportunity?id=${o.id}`}>
                {o.title}, {o.org}
              </a>
            </h3>
            <p>
              {!o.open ? "Closed" : o.deadline && o.deadline < today() ? "Past its date, so hidden" : "Open"}
              {o.deadline ? `. Apply by ${dateText(o.deadline)}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
