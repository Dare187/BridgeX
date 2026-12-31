import { Choices, Form, Send, Text, Tick } from "@/components/form";
import { Page, titled } from "@/components/page";
import { needs } from "@/lib/needs";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("What helps you");

export default async function Mine() {
  const user = await requireUser("/tools/mine");
  return (
    <Page title="What helps you?" lead="This is optional. We ask what helps, not for a diagnosis. We use it to suggest tools." back={{ href: "/tools", label: "tools" }}>
      <Form action="needs" page="/tools/mine">
        <Choices many name="needs" label="Choose all that help you" value={user.needs?.join(",")} options={needs.map((n) => [n.id, n.label] as const)} />
        <Text name="note" label="Anything else that helps you learn or work?" rows={3} value={user.needsNote ?? ""} optional />
        <Tick name="share" label="Show these answers on my work profile, so an employer I give it to can prepare" checked={user.shareNeeds} />
        <Tick name="agree" label="I agree to BridgeX saving these answers. The team's pages never show them, and I can delete them at any time." checked={!!user.needsAgreedAt} />
        <Send>Save</Send>
      </Form>
    </Page>
  );
}
