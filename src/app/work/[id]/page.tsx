import { notFound } from "next/navigation";
import { Form, Hidden, Out, Send } from "@/components/form";
import { Page, titled } from "@/components/page";
import { journey, oneOpportunity } from "@/lib/data";
import { dateText, today } from "@/lib/labels";
import { matchingSkills } from "@/lib/match";
import { requireUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };
export const generateMetadata = async ({ params }: Props) => titled((await oneOpportunity((await params).id))?.title ?? "Opportunity");

export default async function One({ params }: Props) {
  const { id } = await params;
  const user = await requireUser(`/work/${id}`);
  const o = await oneOpportunity(id);
  if (!o || (o.adultOnly && !user.adult)) notFound();
  const j = await journey(user.id);
  const why = matchingSkills(o.skills, j.skillNames);
  const state = j.saved.find((s) => s.opportunityId === o.id)?.state;
  const closed = !o.open || (!!o.deadline && o.deadline < today());
  const button = (to: string, text: string, kind: "main" | "second" | "plain") => (
    <Form action="interest" page={`/work/${o.id}`}>
      <Hidden name="id" value={o.id} />
      <Hidden name="state" value={to} />
      <Send kind={kind}>{text}</Send>
    </Form>
  );
  return (
    <Page title={o.title} lead={`${o.org}. ${o.kind}.`} back={{ href: "/work", label: "all opportunities" }}>
      {closed ? <p className="why">This is closed.</p> : null}
      {why.length ? (
        <p>
          <strong>Why it fits you:</strong> you have {why.join(", ")}.
        </p>
      ) : null}
      <p className="written">{o.about}</p>
      <dl className="facts">
        <dt>Where</dt>
        <dd>
          {o.mode}, {o.place}
        </dd>
        <dt>Skills they want</dt>
        <dd>{o.skills.join(", ")}</dd>
        {o.deadline ? (
          <>
            <dt>Apply by</dt>
            <dd>{dateText(o.deadline)}</dd>
          </>
        ) : null}
        {o.adultOnly ? (
          <>
            <dt>Age</dt>
            <dd>18 or older</dd>
          </>
        ) : null}
      </dl>
      <h2>Access</h2>
      <p className="written">{o.access}</p>
      <p>You can ask any employer for changes that would help you apply or do the job.</p>
      {closed ? null : (
        <>
          <h2>How to apply</h2>
          <p className="written">{o.applyHow}</p>
          {o.applyUrl ? (
            <p>
              <Out href={o.applyUrl}>Apply on the {o.org} site</Out>
            </p>
          ) : null}
        </>
      )}
      <div className="row">
        {state === "applied" ? null : button("applied", "I have applied", "main")}
        {state ? null : button("saved", "Save for later", "second")}
        {state ? button("none", "Take off my list", "plain") : null}
      </div>
      {state === "applied" ? (
        <p>
          You marked this as applied. If you get it, <a href="/earn">record it as paid work</a>.
        </p>
      ) : null}
      <p>
        <a href={`/barriers?place=${encodeURIComponent(`Applying for ${o.title}`)}`}>Applying is hard to do</a>
      </p>
    </Page>
  );
}
