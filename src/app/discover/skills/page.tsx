import { Choices, Form, Hidden, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { journey } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("My skills");

export default async function Skills() {
  const user = await requireUser("/discover/skills");
  const j = await journey(user.id);
  return (
    <Page title="My skills" back={{ href: "/path", label: "my path" }} lead={j.unsorted.length ? "We matched words in your story to skills. It's a simple match, so it can be wrong. You have the final say." : undefined}>
      {j.unsorted.length ? (
        <Form action="sort-skills" page="/discover/skills" label="Skills to check">
          {j.unsorted.map((s) => (
            <section key={s.id} aria-label={s.name}>
              <h2>{s.name}</h2>
              <p>You said:</p>
              <blockquote>{s.quote}</blockquote>
              <Choices name={`keep-${s.id}`} label={`Is ${s.name} one of your skills?`} options={[["yes", "Yes, keep it"], ["no", "No, leave it out"]]} />
              <details>
                <summary>Change the name of {s.name}</summary>
                <Text name={`name-${s.id}`} label="New name" optional />
              </details>
            </section>
          ))}
          <Send>Save my choices</Send>
        </Form>
      ) : null}
      {j.kept.length ? (
        <>
          <h2>Skills you kept</h2>
          <ul className="list">
            {j.kept.map((s) => (
              <li key={s.id}>
                <h3>{s.name}</h3>
                {s.quote ? <blockquote>{s.quote}</blockquote> : <p className="soft">You added this yourself. A story about it would back it up.</p>}
                <Form action="remove-skill" page="/discover/skills">
                  <Hidden name="id" value={s.id} />
                  <Send kind="plain">Remove {s.name}</Send>
                </Form>
              </li>
            ))}
          </ul>
        </>
      ) : j.unsorted.length ? null : (
        <p className="lead">You haven&rsquo;t kept any skills yet.</p>
      )}
      <h2>Add to your skills</h2>
      <p>
        <a href="/discover">Tell another story</a>, or add a skill we missed:
      </p>
      <Form action="add-skill" page="/discover/skills">
        <Text name="skill" label="Skill" />
        <Send kind="second">Add this skill</Send>
      </Form>
      {j.kept.length ? (
        <p className="go">
          <a href="/work">See work that fits these skills</a>
        </p>
      ) : null}
    </Page>
  );
}
