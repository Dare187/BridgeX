import { actions, FormProblem, sweep } from "@/lib/actions";
import { getUser, leaveFlash, localPath } from "@/lib/session";
import { sorryPage } from "@/lib/sorry";

const go = (to: string) => new Response(null, { status: 303, headers: { Location: to } });

/**
 * Every form in BridgeX posts here and lands on a real page. Nothing depends on scripts in the browser, so forms work
 * on a slow phone, and a screen reader always hears a page load with a title that says what happened.
 */
export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  // Only BridgeX's own pages may send forms.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return new Response("This form came from another site.", { status: 403 });

  const name = (await params).action;
  const action = Object.hasOwn(actions, name) ? actions[name] : null;
  if (!action) return new Response("Not found", { status: 404 });

  let page = "/";
  try {
    const form = await request.formData();
    page = localPath(form.get("page") as string | null, "/today");
    return await handle(name, action, form, page);
  } catch (e) {
    // A failed query's own message lists what the person typed. Log the reason under it instead, and never the form.
    const why = e instanceof Error && e.cause instanceof Error ? e.cause : e;
    console.error(`The form "${name}" failed: ${why instanceof Error ? (why.stack ?? why.message) : "unknown reason"}`);
    return sorryPage(page, request.headers.get("cookie"));
  }
}

async function handle(name: string, action: (typeof actions)[string], form: FormData, page: string): Promise<Response> {
  const user = await getUser();
  if (action.who !== "anyone" && !user) return go(`/signin?next=${encodeURIComponent(page)}`);
  if (action.who === "team" && !user?.team) return new Response("Not found", { status: 404 });
  if (Math.random() < 0.02) await sweep();

  try {
    const { to, notice } = await action.run({ form, user: user! });
    if (notice) await leaveFlash({ notice });
    return go(to);
  } catch (e) {
    if (!(e instanceof FormProblem)) throw e;
    const values: Record<string, string[]> = {};
    for (const k of new Set(form.keys())) if (k !== "password" && k !== "token") values[k] = form.getAll(k).map((v) => String(v).slice(0, 20_000));
    await leaveFlash({ errors: e.errors, values, form: name });
    return go(page);
  }
}
