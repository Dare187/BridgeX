import { Page, titled } from "@/components/page";
import { allOpportunities, journey } from "@/lib/data";
import { dateText, today } from "@/lib/labels";
import { rank } from "@/lib/match";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Work and opportunities");

export default async function Work() {
  const user = await requireUser("/work");
  const [j, all] = await Promise.all([journey(user.id), allOpportunities()]);
  const list = rank(all, j.skillNames, user.adult, today());
  const state = new Map(j.saved.map((s) => [s.opportunityId, s.state]));
  const mine = all.filter((o) => state.has(o.id));
  return (
    <Page title="Work and opportunities" lead="Every listing is added by the BridgeX team. The ones that fit your skills come first.">
      <p>
        <a href="/me/profile">My work profile</a> is a page you can print or save for an employer. <a href="/earn">Record paid work</a> when you get it.
      </p>
      {j.skillNames.length ? null : (
        <p>
          <a href="/discover">Tell a story</a> or <a href="/discover/skills">add your skills</a> to see which ones fit you.
        </p>
      )}
      {mine.length ? (
        <>
          <h2>Your list</h2>
          <ul>
            {mine.map((o) => (
              <li key={o.id}>
                <a href={`/work/${o.id}`}>
                  {o.title}, {o.org}
                </a>
                : {state.get(o.id) === "applied" ? "applied" : "saved"}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <h2>{list.length ? `${list.length} open now` : "Nothing open yet"}</h2>
      {list.length ? (
        <ul className="list">
          {list.map(({ o, why }) => (
            <li key={o.id}>
              <h3>
                <a href={`/work/${o.id}`}>{o.title}</a>
              </h3>
              <p>
                {o.org}. {o.kind}. {o.mode}, {o.place}.
              </p>
              {why.length ? <p className="why">Fits you: {why.join(", ")}</p> : null}
              {o.deadline ? <p>Apply by {dateText(o.deadline)}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p>The team is still adding the first opportunities. We only show real ones, so this page stays empty until there is something you can apply for.</p>
      )}
    </Page>
  );
}
