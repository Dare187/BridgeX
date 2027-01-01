import { Form, Out, Send } from "@/components/form";
import { Page, titled } from "@/components/page";
import { needLabel, tools } from "@/lib/needs";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Tools that help");

export default async function Tools() {
  const user = await requireUser("/tools");
  const picked = user.needs?.filter((n) => n !== "none") ?? [];
  const fits = tools.filter((t) => t.for.some((f) => picked.includes(f)));
  const rest = tools.filter((t) => !fits.includes(t));
  const show = (list: typeof tools) => (
    <ul className="list">
      {list.map((t) => (
        <li key={t.name}>
          <h3>{t.name}</h3>
          <p className="soft">{t.on}. Free.</p>
          <p>{t.what}</p>
          <p>
            <Out href={t.url}>
              How to use {t.name}, from {t.by}
            </Out>
          </p>
        </li>
      ))}
    </ul>
  );
  return (
    <Page title="Tools that help" lead="Free tools for learning and working. Many are already on your phone or computer." back={{ href: "/path", label: "my path" }}>
      {user.needs ? (
        <>
          <p>You told us: {user.needs.map(needLabel).join("; ")}.</p>
          <div className="row">
            <a className="button second" href="/tools/mine">
              Change my answers
            </a>
            <Form action="forget-needs" page="/tools">
              <Send kind="plain">Delete my answers</Send>
            </Form>
          </div>
        </>
      ) : (
        <p className="go">
          <a className="button main" href="/tools/mine">
            Say what helps you
          </a>
        </p>
      )}
      {fits.length ? (
        <>
          <h2>Good fits for you</h2>
          {show(fits)}
        </>
      ) : null}
      {rest.length ? (
        <>
          <h2>{fits.length ? "More tools" : "All tools"}</h2>
          {show(rest)}
        </>
      ) : null}
      <h2>Still stuck?</h2>
      <p>
        <a href="/barriers">Tell the team what is hard to use</a>. It also shows us what to build next.
      </p>
    </Page>
  );
}
