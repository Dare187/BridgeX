import { Form, Hidden, Send, Text } from "@/components/form";
import { Page, titled } from "@/components/page";
import { ShowPassword } from "@/components/reveal";

export const generateMetadata = async () => ({ ...(await titled("Choose a new password")), robots: { index: false }, referrer: "same-origin" as const });

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = ((await searchParams).token ?? "").slice(0, 100);
  return (
    <Page title="Choose a new password">
      <Form action="reset" page={`/reset?token=${encodeURIComponent(token)}`}>
        <Hidden name="token" value={token} />
        <Text name="password" label="New password" type="password" autoComplete="new-password" hint="At least 10 characters. A short sentence works well." />
        <ShowPassword target="f-password" />
        <Send>Save my new password</Send>
      </Form>
    </Page>
  );
}
