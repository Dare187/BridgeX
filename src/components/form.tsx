import type { ReactNode } from "react";
import { getFlash } from "@/lib/session";

/** Form parts. Each one shows its own error, keeps what was typed, and ties label, hint and error to the box. */

export function Form({ action, page, children, label }: { action: string; page: string; children: ReactNode; label?: string }) {
  return (
    <form method="post" action={`/do/${action}`} noValidate aria-label={label}>
      <input type="hidden" name="page" value={page} />
      {children}
    </form>
  );
}

export const Hidden = ({ name, value }: { name: string; value: string }) => <input type="hidden" name={name} value={value} />;

const Problem = ({ id, text }: { id: string; text?: string }) =>
  text ? (
    <p className="error" id={id}>
      <span className="sr">Error: </span>
      {text}
    </p>
  ) : null;

type Common = { name: string; label: ReactNode; hint?: ReactNode; value?: string; optional?: boolean };

export async function Text({ name, label, hint, value = "", optional, type = "text", autoComplete, rows, short }: Common & { type?: string; autoComplete?: string; rows?: number; short?: boolean }) {
  const f = await getFlash();
  const id = `f-${name}`;
  const error = f.errors?.[name];
  const props = {
    id,
    name,
    defaultValue: f.values?.[name]?.[0] ?? value,
    "aria-describedby": [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined,
    "aria-invalid": error ? (true as const) : undefined,
    required: !optional,
  };
  return (
    <div className={error ? "field wrong" : "field"}>
      <label htmlFor={id}>
        {label}
        {optional ? " (optional)" : ""}
      </label>
      {hint ? (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      <Problem id={`${id}-error`} text={error} />
      {rows ? <textarea {...props} rows={rows} /> : <input {...props} type={type} autoComplete={autoComplete} className={short ? "short" : undefined} />}
    </div>
  );
}

/** One question with a short list of answers. Real radio buttons and tick boxes, so keys and screen readers just work. */
export async function Choices({ name, label, hint, value, options, many, big }: Common & { options: ReadonlyArray<readonly [string, ReactNode]>; many?: boolean; big?: boolean }) {
  const f = await getFlash();
  const id = `f-${name}`;
  const error = f.errors?.[name];
  const picked = f.values ? (f.values[name] ?? []) : value ? value.split(",") : [];
  return (
    <fieldset className={error ? "field wrong" : "field"} aria-describedby={[hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined}>
      <legend className={big ? "big" : undefined}>{label}</legend>
      {hint ? (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      <Problem id={`${id}-error`} text={error} />
      {options.map(([v, text], i) => (
        <label className="pick" key={v}>
          <input id={i ? undefined : id} type={many ? "checkbox" : "radio"} name={name} value={v} defaultChecked={picked.includes(v)} />
          <span>{text}</span>
        </label>
      ))}
    </fieldset>
  );
}

export async function Tick({ name, label, checked }: { name: string; label: ReactNode; checked?: boolean }) {
  const f = await getFlash();
  const id = `f-${name}`;
  const error = f.errors?.[name];
  return (
    <div className={error ? "field wrong" : "field"}>
      <Problem id={`${id}-error`} text={error} />
      <label className="pick">
        <input id={id} type="checkbox" name={name} value="yes" defaultChecked={f.values ? f.values[name]?.[0] === "yes" : checked} aria-describedby={error ? `${id}-error` : undefined} aria-invalid={error ? true : undefined} />
        <span>{label}</span>
      </label>
    </div>
  );
}

export const Send = ({ children, kind = "main" }: { children: ReactNode; kind?: "main" | "second" | "plain" }) => (
  <button type="submit" className={kind}>
    {children}
  </button>
);

/** A link to another site. Opens in the same tab, so Back always works, and says where it goes. */
export const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} rel="noreferrer">
    {children}
  </a>
);
