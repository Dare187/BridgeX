import { Page, titled } from "@/components/page";
import { journey, whatNext } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Today");

export default async function Today() {
  const user = await requireUser("/today");
  const j = await journey(user.id);
  const next = whatNext(j);
  return (
    <Page title={`Hello, ${user.name}`}>
      <section className="next" aria-labelledby="next">
        <h2 id="next">{next.title}</h2>
        <p>{next.why}</p>
        <p className="go">
          <a className="button" href={next.href}>
            {next.button}
          </a>
        </p>
      </section>
      <h2>Or do something else</h2>
      <ul className="list">
        {user.needs ? null : (
          <li>
            <h3>
              <a href="/tools/mine">Say what helps you</a>
            </h3>
            <p>Get free tools that fit. You don&rsquo;t have to share a diagnosis.</p>
          </li>
        )}
        {next.href === "/discover" ? null : (
          <li>
            <h3>
              <a href="/discover">Add a story</a>
            </h3>
            <p>Every new story can show another skill.</p>
          </li>
        )}
        {next.href === "/work" ? null : (
          <li>
            <h3>
              <a href="/work">Look at opportunities</a>
            </h3>
            <p>You don&rsquo;t have to finish learning first.</p>
          </li>
        )}
        <li>
          <h3>
            <a href="/path">See my whole path</a>
          </h3>
          <p>All five spans, and how far you&rsquo;ve come.</p>
        </li>
      </ul>
    </Page>
  );
}
