import { redirect } from "next/navigation";
import { Form, Hidden, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { ShowPassword } from "@/components/reveal";
import { getUser, localPath } from "@/lib/session";

export const generateMetadata = () => titled("Sign in");

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = localPath((await searchParams).next, "/today");
  if (await getUser()) redirect(next);
  return (
    <Page title="Sign in">
      <Form action="signin" page={`/signin?next=${encodeURIComponent(next)}`}>
        <Hidden name="next" value={next} />
        <Text name="email" label="Email address" type="email" autoComplete="email" />
        <Text name="password" label="Password" type="password" autoComplete="current-password" />
        <ShowPassword target="f-password" />
        <Send>Sign in</Send>
      </Form>
      <p>Forgotten your password? Ask the BridgeX team for a link to choose a new one.</p>
      <p>
        New here? <a href={`/join?next=${encodeURIComponent(next)}`}>Create an account</a>. SkillBridge accounts don&rsquo;t work here.
      </p>
    </Page>
  );
}
