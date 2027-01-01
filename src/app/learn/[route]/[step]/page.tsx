import { notFound, redirect } from "next/navigation";
import { Choices, Form, Hidden, Out, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { journey } from "@/lib/data";
import { findRoute, minutesText, nextStep } from "@/lib/routes";
import { requireUser } from "@/lib/session";

type Props = { params: Promise<{ route: string; step: string }> };
const find = async (params: Props["params"]) => {
  const p = await params;
  const route = findRoute(p.route);
  const step = route?.steps.find((s) => s.id === p.step);
  return route && step ? { route, step, n: route.steps.indexOf(step) + 1 } : null;
};
export const generateMetadata = async ({ params }: Props) => {
  const x = await find(params);
  return titled(x ? `Step ${x.n}: ${x.step.title}, ${x.route.name}` : "Learn");
};

export default async function StepPage({ params }: Props) {
  const x = await find(params);
  if (!x) notFound();
  const { route, step, n } = x;
  const here = `/learn/${route.id}/${step.id}`;
  const user = await requireUser(here);
  const j = await journey(user.id);
  const done = j.doneIn(route.id);
  if (!j.active.some((a) => a.route.id === route.id) || (!done.has(step.id) && nextStep(route, done) !== step)) redirect(`/learn/${route.id}`);
  const sent = j.steps.find((s) => s.routeId === route.id && s.stepId === step.id);
  return (
    <Page title={step.title} lead={`Step ${n} of ${route.steps.length} in ${route.name}. About ${minutesText(step.minutes)}.`} back={{ href: `/learn/${route.id}`, label: route.name }}>
      <h2>1. Learn</h2>
      <p>
        <Out href={step.lesson.url}>
          {step.lesson.title}, from {step.lesson.from}
        </Out>
      </p>
      <p className="hint">This opens another site. Come back here when you&rsquo;re done.</p>
      <h2>2. Make</h2>
      <p>{step.task}</p>
      <p>
        Practise in <Out href={route.practise.url}>{route.practise.name}</Out>.
      </p>
      <h2>3. Send</h2>
      {sent ? <p className="why">You have finished this step. You can still change what you sent.</p> : null}
      <Form action="finish-step" page={here}>
        <Hidden name="route" value={route.id} />
        <Hidden name="step" value={step.id} />
        <Text name="note" label="Tell us what you made" hint={step.send} rows={6} value={sent?.note} />
        <Text name="link" label="Link to your work" hint="A view-only link, starting with https://. Check that it shows nothing private." type="url" value={sent?.link ?? ""} optional />
        <Choices name="answer" label={`Quick question: ${step.ask}`} options={step.options.map((o, i) => [String(i), o] as const)} value={sent ? String(step.answer) : undefined} />
        <Send>{sent ? "Save my changes" : n === route.steps.length ? "Send and finish the route" : "Send and open the next step"}</Send>
      </Form>
      <p>
        <a href={`/barriers?place=${encodeURIComponent(`${route.name}, step ${n}: ${step.title}`)}`}>This lesson or tool was hard to use</a>
      </p>
    </Page>
  );
}
