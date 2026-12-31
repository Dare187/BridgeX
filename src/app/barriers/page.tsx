import { desc, eq } from "drizzle-orm";
import { Form, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { barrierStatus } from "@/lib/labels";
import { getDb } from "@/lib/db";
import { barriers } from "@/lib/schema";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Something is hard to use");

export default async function Barriers({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const place = ((await searchParams).place ?? "").slice(0, 200);
  const here = place ? `/barriers?place=${encodeURIComponent(place)}` : "/barriers";
  const user = await requireUser(here);
  const mine = await (await getDb()).select().from(barriers).where(eq(barriers.userId, user.id)).orderBy(desc(barriers.createdAt));
  return (
    <Page title="Something is hard to use" lead="Tell us about any page, lesson, tool or place that got in your way. It isn't your fault, and it helps us fix it.">
      <Form action="report-barrier" page={here}>
        <Text name="place" label="Where did it happen?" value={place} hint="For example: a lesson, a page in BridgeX, a job form." />
        <Text name="what" label="What went wrong?" rows={5} />
        <Text name="using" label="What were you using?" hint="For example: TalkBack on an Android phone." optional />
        <Send>Send to the team</Send>
      </Form>
      {mine.length ? (
        <>
          <h2>What you&rsquo;ve reported</h2>
          <ul className="list">
            {mine.map((b) => (
              <li key={b.id}>
                <h3>{b.place}</h3>
                <p className="written">{b.what}</p>
                <p className="why">{barrierStatus[b.status]}</p>
                {b.reply ? <p className="written">Reply from the team: {b.reply}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Page>
  );
}
