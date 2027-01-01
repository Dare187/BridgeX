import { Form, Send, Tick } from "@/components/form";
import { Page, titled } from "@/components/page";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("Me");

export default async function Me() {
  const user = await requireUser("/me");
  return (
    <Page title={user.name} lead={`You sign in with ${user.email}.`}>
      <ul className="list">
        <li>
          <h2>
            <a href="/me/profile">My work profile</a>
          </h2>
          <p>Your skills, what you&rsquo;ve made and paid work, on one page to print or save.</p>
        </li>
        <li>
          <h2>
            <a href="/tools/mine">What helps me</a>
          </h2>
          <p>{user.needs ? (user.shareNeeds ? "Saved, and shown on your work profile." : "Saved, and hidden from your work profile.") : "Not answered. This is optional."}</p>
        </li>
        <li>
          <h2>
            <a href="/fit">Text and colours</a>
          </h2>
          <p>How BridgeX looks and reads on this device.</p>
        </li>
        <li>
          <h2>
            <a href="/privacy">Your information</a>
          </h2>
          <p>What we keep, and who can see it.</p>
        </li>
      </ul>
      <h2>Delete my account</h2>
      <p>This deletes your stories, skills, steps, answers and paid work for good. We can&rsquo;t bring them back.</p>
      <Form action="delete-account" page="/me">
        <Tick name="sure" label="Yes, delete everything" />
        <Send kind="second">Delete my account</Send>
      </Form>
    </Page>
  );
}
