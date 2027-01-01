import { notFound } from "next/navigation";
import { Form, Hidden, Out, Send } from "@/components/form";
import { Page, titled } from "@/components/page";
import { journey } from "@/lib/data";
import { findRoute, minutesText, nextStep, routeDays } from "@/lib/routes";
import { requireUser } from "@/lib/session";

type Props = { params: Promise<{ route: string }> };
export const generateMetadata = async ({ params }: Props) => titled(findRoute((await params).route)?.name ?? "Learn");

export default async function RoutePage({ params }: Props) {
  const route = findRoute((await params).route);
  if (!route) notFound();
  const user = await requireUser(`/learn/${route.id}`);
  const j = await journey(user.id);
  const started = j.active.some((a) => a.route.id === route.id);
  const done = j.doneIn(route.id);
  const next = nextStep(route, done);
  return (
    <Page title={route.name} lead={route.gives} back={{ href: "/learn", label: "all routes" }}>
      {!started ? (
        <Form action="start-route" page={`/learn/${route.id}`}>
          <Hidden name="route" value={route.id} />
          <Send>Start this route</Send>
        </Form>
      ) : next ? (
        <p className="go">
          <a className="button main" href={`/learn/${route.id}/${next.id}`}>
            Go to step {route.steps.indexOf(next) + 1}: {next.title}
          </a>
        </p>
      ) : (
        <>
          <p className="why">You finished this route. It is on your work profile.</p>
          <p>
            <a href="/work">See work that fits</a>
          </p>
        </>
      )}
      <h2>What to expect</h2>
      <dl className="facts">
        <dt>Time</dt>
        <dd>
          About {routeDays(route, user.minutesPerDay)} days, at {minutesText(user.minutesPerDay)} a day
        </dd>
        <dt>Leads to</dt>
        <dd>{route.work}</dd>
        <dt>Where you&rsquo;ll practise</dt>
        <dd>
          <Out href={route.practise.url}>{route.practise.name}</Out>
        </dd>
        <dt>Access</dt>
        <dd>
          {route.access} {route.triedBy ?? "Nobody who uses a screen reader has tried this whole route for us yet, so please tell us what is hard."}
        </dd>
      </dl>
      <h2>Steps</h2>
      <ol className="list">
        {route.steps.map((s, i) => {
          const open = started && (done.has(s.id) || s === next);
          return (
            <li key={s.id}>
              <h3>
                {i + 1}. {open ? <a href={`/learn/${route.id}/${s.id}`}>{s.title}</a> : s.title}
              </h3>
              <p className="soft">
                {minutesText(s.minutes)}. {done.has(s.id) ? <span className="tag done">Done</span> : s === next && started ? "You are here." : started ? "Opens when you finish the step before." : ""}
              </p>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
