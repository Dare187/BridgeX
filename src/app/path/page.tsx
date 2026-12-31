import { Page, titled } from "@/components/page";
import { journey, stages } from "@/lib/data";
import { requireUser } from "@/lib/session";

export const generateMetadata = () => titled("My path");

export default async function Path() {
  const user = await requireUser("/path");
  const list = stages(user, await journey(user.id));
  const crossed = list.filter((s) => s.done).length;
  return (
    <Page title="My path" lead={`You have crossed ${crossed} of 5 spans. You can work on them in any order.`}>
      <ol className="spans">
        {list.map((s) => (
          <li key={s.id} className={s.done ? "crossed" : undefined}>
            <h2>
              <a href={s.href}>{s.name}</a>
            </h2>
            <p>{s.does}</p>
            <p className="why">
              {s.done ? "Crossed. " : ""}
              {s.now}
            </p>
          </li>
        ))}
      </ol>
    </Page>
  );
}
