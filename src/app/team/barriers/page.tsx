import { desc, eq } from "drizzle-orm";
import { Choices, Form, Hidden, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { getDb } from "@/lib/db";
import { barrierStatus, dateText } from "@/lib/labels";
import { barriers, users } from "@/lib/schema";
import { requireTeam } from "@/lib/session";

export const generateMetadata = () => titled("Reported problems");

export default async function TeamBarriers({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireTeam();
  const { id } = await searchParams;
  const list = await (await getDb()).select({ b: barriers, name: users.name }).from(barriers).innerJoin(users, eq(users.id, barriers.userId)).orderBy(desc(barriers.createdAt));
  const open = list.find((x) => x.b.id === id);
  if (open)
    return (
      <Page title={open.b.place} lead={`Reported by ${open.name} on ${dateText(open.b.createdAt)}.`} back={{ href: "/team/barriers", label: "all reported problems" }}>
        <p className="written">{open.b.what}</p>
        {open.b.using ? <p>Using: {open.b.using}</p> : null}
        <Form action="answer-barrier" page={`/team/barriers?id=${open.b.id}`}>
          <Hidden name="id" value={open.b.id} />
          <Choices name="status" label="Status" value={open.b.status} options={Object.entries(barrierStatus)} />
          <Text name="reply" label="Reply to the person" rows={4} value={open.b.reply} optional />
          <Send>Save</Send>
        </Form>
      </Page>
    );
  return (
    <Page title="Reported problems" back={{ href: "/team", label: "Team" }} lead={list.length ? undefined : "Nothing reported yet."}>
      <ul className="list">
        {list.map(({ b, name }) => (
          <li key={b.id}>
            <h2>
              <a href={`/team/barriers?id=${b.id}`}>{b.place}</a>
            </h2>
            <p>
              {name}, {dateText(b.createdAt)}. <strong>{b.status === "new" ? "New" : barrierStatus[b.status]}</strong>
            </p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
