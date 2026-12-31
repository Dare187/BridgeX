import { Choices, Form, Hidden, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { journey } from "@/lib/data";
import { areas } from "@/lib/find-skills";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Tell a story");

export default async function Discover() {
  const user = await requireUser("/discover");
  const j = await journey(user.id);
  return (
    <Page title="Tell us one thing you've done" lead="Paid or not, big or small. We look for skills in your words, and you decide which ones are right." back={{ href: "/path", label: "my path" }}>
      <Form action="add-story" page="/discover">
        <Choices name="area" label="What is it about?" options={areas.map((a) => [a.id, a.label] as const)} />
        <Text
          name="body"
          label="What did you do?"
          rows={7}
          hint="For example: I sold small chops at weekends. I took orders on WhatsApp and kept a record of who had paid. You can speak instead of typing if your keyboard has a microphone. Leave out private details such as phone numbers."
        />
        <Send>Find the skills in this</Send>
      </Form>
      {j.skills.length ? (
        <p>
          <a href="/discover/skills">Go to my skills</a>
        </p>
      ) : null}
      {j.stories.length ? (
        <>
          <h2>Stories you&rsquo;ve told</h2>
          <ul className="list">
            {j.stories.map((s, i) => (
              <li key={s.id}>
                <h3>{areas.find((a) => a.id === s.area)?.label}</h3>
                <p className="written">{s.body}</p>
                <Form action="delete-story" page="/discover">
                  <Hidden name="id" value={s.id} />
                  <Send kind="plain">
                    Delete this story<span className="sr">, number {i + 1}</span>
                  </Send>
                </Form>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Page>
  );
}
