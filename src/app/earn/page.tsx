import { Choices, Form, Hidden, Send, Text, Tick } from "@/components/form";
import { Page, titled } from "@/components/page";
import { paidKinds } from "@/lib/actions";
import { journey } from "@/lib/data";
import { dateText } from "@/lib/labels";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Paid work");

export default async function Earn() {
  const user = await requireUser("/earn");
  const { earned } = await journey(user.id);
  return (
    <Page title="Paid work" lead="Keep a record of work you've been paid for. It goes on your work profile." back={{ href: "/path", label: "my path" }}>
      {earned.length ? (
        <ul className="list">
          {earned.map((e) => (
            <li key={e.id}>
              <h2>{e.what}</h2>
              <p>
                {e.who}. {e.kind}. Started {dateText(e.startedOn)}.
              </p>
              <Form action="delete-earning" page="/earn">
                <Hidden name="id" value={e.id} />
                <Send kind="plain">Delete {e.what}</Send>
              </Form>
            </li>
          ))}
        </ul>
      ) : null}
      <h2>{earned.length ? "Add another" : "Add paid work"}</h2>
      <Form action="earn" page="/earn">
        <Text name="what" label="What is the work?" hint="For example: Social media assistant." />
        <Text name="who" label="Who pays you?" hint="You can write 'A private client'." />
        <Choices name="kind" label="What kind of work is it?" options={paidKinds.map((k) => [k, k] as const)} />
        <Text name="startedOn" label="When did you start?" type="date" short />
        <Tick name="countMe" label="Count me in the pilot results. The team sees only a number, not my name or what I earn." />
        <Send>Record this work</Send>
      </Form>
    </Page>
  );
}
