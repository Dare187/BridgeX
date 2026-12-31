import { cookies } from "next/headers";
import { Choices, Form, Send } from "@/components/form";
import { Page, titled } from "@/components/page";
import { FIT_COOKIE, fitOptions, readFit } from "@/lib/fit";

export const generateMetadata = () => titled("Text and colours");

const asks = { size: "Text size", colour: "Colours", space: "Spacing", motion: "Movement", listen: "Reading aloud" } as const;

export default async function Fit() {
  const fit = readFit((await cookies()).get(FIT_COOKIE)?.value);
  return (
    <Page title="Text and colours" lead="Set how BridgeX looks and reads. You don't need an account, and it is saved only on this device.">
      <Form action="fit" page="/fit">
        {(Object.keys(asks) as Array<keyof typeof asks>).map((k) => (
          <Choices key={k} name={k} label={asks[k]} value={fit[k]} options={fitOptions[k]} hint={k === "listen" ? "Uses the voice on your device. If you use a screen reader, you don't need this." : undefined} />
        ))}
        <Send>Save</Send>
      </Form>
    </Page>
  );
}
