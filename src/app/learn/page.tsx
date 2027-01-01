import { Choices, Form, Send } from "@/components/form";
import { Page, titled } from "@/components/page";
import { journey } from "@/lib/data";
import { routeDays, routes } from "@/lib/routes";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Learn");

export default async function Learn() {
  const user = await requireUser("/learn");
  const j = await journey(user.id);
  return (
    <Page title="Choose a route" lead="Each route ends with something you made and can show. You can follow more than one." back={{ href: "/path", label: "my path" }}>
      <ul className="list">
        {routes.map((r) => {
          const a = j.active.find((x) => x.route.id === r.id);
          return (
            <li key={r.id}>
              <h2>
                <a href={`/learn/${r.id}`}>{r.name}</a>
              </h2>
              <p>{r.gives}</p>
              <p className="soft">
                {r.steps.length} steps, about {routeDays(r, user.minutesPerDay)} days. Leads to: {r.work.toLowerCase()}.
              </p>
              {a ? <p className="why">{a.next ? `${a.done.size} of ${r.steps.length} steps done` : "Finished"}</p> : null}
            </li>
          );
        })}
      </ul>
      <h2>How long do you have each day?</h2>
      <Form action="minutes" page="/learn">
        <Choices name="minutes" label="Time each day" value={String(user.minutesPerDay)} options={[["30", "30 minutes"], ["60", "1 hour"], ["120", "2 hours"]]} hint="If you miss a day, carry on where you stopped. There are no deadlines." />
        <Send kind="second">Save</Send>
      </Form>
    </Page>
  );
}
