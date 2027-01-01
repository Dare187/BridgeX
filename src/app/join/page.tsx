import { redirect } from "next/navigation";
import { Choices, Form, Hidden, Send, Text, Tick } from "@/components/form";
import { Page, titled } from "@/components/page";
import { ShowPassword } from "@/components/reveal";
import { getUser, localPath } from "@/lib/session";

export const generateMetadata = () => titled("Create your account");

export default async function Join({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUser()) redirect("/today");
  const next = localPath((await searchParams).next, "/today");
  return (
    <Page title="Create your account" lead="It takes about a minute, and it is free.">
      <Form action="join" page={`/join?next=${encodeURIComponent(next)}`}>
        <Hidden name="next" value={next} />
        <Text name="name" label="What should we call you?" autoComplete="given-name" />
        <Text name="email" label="Email address" type="email" autoComplete="email" hint="You'll use it to sign in." />
        <Text name="password" label="Password" type="password" autoComplete="new-password" hint="At least 10 characters. A short sentence works well." />
        <ShowPassword target="f-password" />
        <Choices name="age" label="How old are you?" options={[["adult", "18 or older"], ["minor", "Under 18"]]} />
        <fieldset className="field">
          <legend>If you are under 18</legend>
          <p className="hint">Do this part with your parent or guardian. Skip it if you are 18 or older.</p>
          <Text name="guardian" label="Parent's or guardian's name" optional />
          <Tick name="guardianAgrees" label="My parent or guardian agrees to me using BridgeX" />
        </fieldset>
        <Send>Create account</Send>
      </Form>
      <p>
        We keep only what you give us, and you can delete it at any time. <a href="/privacy">Read about your information</a>.
      </p>
      <p>
        Already have an account? <a href={`/signin?next=${encodeURIComponent(next)}`}>Sign in</a>.
      </p>
    </Page>
  );
}
