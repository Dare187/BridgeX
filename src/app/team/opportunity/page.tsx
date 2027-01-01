import { notFound } from "next/navigation";
import { Choices, Form, Hidden, Send, Text, Tick } from "@/components/form";
import { Page, titled } from "@/components/page";
import { modes, workKinds } from "@/lib/actions";
import { oneOpportunity } from "@/lib/data";
import { requireTeam } from "@/lib/session";

export const generateMetadata = () => titled("Opportunity details");

export default async function EditOpportunity({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireTeam();
  const { id } = await searchParams;
  const o = id ? await oneOpportunity(id) : null;
  if (id && !o) notFound();
  return (
    <Page title={o ? "Change an opportunity" : "Add an opportunity"} lead="Add only real opportunities that you have checked yourself." back={{ href: "/team", label: "Team" }}>
      <Form action="save-opportunity" page={o ? `/team/opportunity?id=${o.id}` : "/team/opportunity"}>
        {o ? <Hidden name="id" value={o.id} /> : null}
        <Text name="title" label="Title" value={o?.title} />
        <Text name="org" label="Who is offering it?" value={o?.org} />
        <Choices name="kind" label="Kind" value={o?.kind} options={workKinds.map((k) => [k, k] as const)} />
        <Choices name="mode" label="Where does it happen?" value={o?.mode} options={modes.map((m) => [m, m] as const)} />
        <Text name="place" label="Place" hint="For example: Yaba, Lagos. For remote work, say who can apply." value={o?.place} />
        <Text name="about" label="What is it?" rows={6} value={o?.about} hint="What the person will do, the pay and the hours, if you know them." />
        <Text name="skills" label="Skills they want" hint="Put a comma between them. For example: Writing, Spreadsheets." value={o?.skills.join(", ")} />
        <Text name="access" label="Access" rows={4} value={o?.access} hint="Steps, lifts and toilets, software that works with a screen reader, how the interview runs, and changes they'll make. If you haven't asked, say so." />
        <Text name="applyHow" label="How to apply" rows={3} value={o?.applyHow} />
        <Text name="applyUrl" label="Link to apply" type="url" value={o?.applyUrl ?? ""} optional />
        <Text name="deadline" label="Last day to apply" type="date" short value={o?.deadline ?? ""} optional />
        <Tick name="adultOnly" label="Only for people aged 18 or older" checked={o?.adultOnly} />
        {o ? <Tick name="closed" label="Close it, so people no longer see it" checked={!o.open} /> : null}
        <Send>Save</Send>
      </Form>
    </Page>
  );
}
