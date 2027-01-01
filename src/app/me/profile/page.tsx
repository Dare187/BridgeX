import { Page, titled } from "@/components/page";
import { journey } from "@/lib/data";
import { dateText } from "@/lib/labels";
import { needLabel } from "@/lib/needs";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("My work profile");

export default async function Profile() {
  const user = await requireUser("/me/profile");
  const j = await journey(user.id);
  const helps = user.shareNeeds ? (user.needs ?? []).filter((n) => n !== "none") : [];
  const empty = !j.kept.length && !j.steps.length && !j.earned.length;
  return (
    <Page title={user.name} lead="Work profile" back={{ href: "/me", label: "Me" }}>
      <p className="noprint soft">Only you can see this page. Use Print in your browser&rsquo;s menu to print it or save it as a PDF for an employer.</p>
      {empty ? (
        <p>
          Nothing here yet. <a href="/discover">Tell a story</a> to add your first skill.
        </p>
      ) : null}
      {j.kept.length ? (
        <>
          <h2>Skills</h2>
          <dl className="facts">
            {j.kept.map((s) => (
              <div key={s.id}>
                <dt>{s.name}</dt>
                <dd>{s.quote ?? "Added by me"}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
      {j.active.some((a) => a.done.size) ? (
        <>
          <h2>Learning and work I made</h2>
          {j.active
            .filter((a) => a.done.size)
            .map(({ route, done, next }) => (
              <section key={route.id} aria-label={route.name}>
                <h3>
                  {route.name}: {next ? `${done.size} of ${route.steps.length} steps` : "finished"}
                </h3>
                <ul>
                  {route.steps
                    .filter((s) => done.has(s.id))
                    .map((s) => {
                      const link = j.steps.find((d) => d.routeId === route.id && d.stepId === s.id)?.link;
                      return (
                        <li key={s.id}>
                          {s.title}
                          {link ? (
                            <>
                              : <a href={link} rel="noreferrer nofollow">{link}</a>
                            </>
                          ) : null}
                        </li>
                      );
                    })}
                </ul>
              </section>
            ))}
        </>
      ) : null}
      {j.earned.length ? (
        <>
          <h2>Paid work</h2>
          <ul>
            {j.earned.map((e) => (
              <li key={e.id}>
                {e.what}, {e.who}. {e.kind}, from {dateText(e.startedOn)}.
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {helps.length || (user.shareNeeds && user.needsNote) ? (
        <>
          <h2>What helps me do my best work</h2>
          <ul>
            {helps.map((n) => (
              <li key={n}>{needLabel(n)}</li>
            ))}
            {user.needsNote ? <li>{user.needsNote}</li> : null}
          </ul>
        </>
      ) : null}
      {empty ? null : <p className="soft">Written by {user.name} with BridgeX. BridgeX hasn&rsquo;t checked these details.</p>}
    </Page>
  );
}
