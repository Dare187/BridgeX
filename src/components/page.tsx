import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getFlash } from "@/lib/session";
import { Focused } from "./focus";

/** Page titles say what happened first ("Error", "Saved"), because the title is what a screen reader reads first. */
export async function titled(title: string): Promise<Metadata> {
  const f = await getFlash();
  const first = f.errors ? "Error: " : f.notice ? `${f.notice.split(/[.!]/)[0]}. ` : "";
  return { title: `${first}${title} | BridgeX` };
}

export async function Page({ title, lead, back, children, wide }: { title: string; lead?: ReactNode; back?: { href: string; label: string }; children?: ReactNode; wide?: boolean }) {
  const { errors, notice } = await getFlash();
  return (
    <div className={wide ? "page wide" : "page"}>
      {back ? (
        <p className="back">
          <a href={back.href}>Back to {back.label}</a>
        </p>
      ) : null}
      {errors ? (
        <Focused id="problem" className="message problem">
          <h2 id="problem-title">There is a problem</h2>
          <ul>
            {Object.entries(errors).map(([field, text]) => (
              <li key={field}>
                <a href={`#f-${field}`}>{text}</a>
              </li>
            ))}
          </ul>
        </Focused>
      ) : notice ? (
        <Focused id="notice" className="message good">
          <p id="notice-title">{notice}</p>
        </Focused>
      ) : null}
      <h1>{title}</h1>
      {lead ? <p className="lead">{lead}</p> : null}
      {children}
    </div>
  );
}
