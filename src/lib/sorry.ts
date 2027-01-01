import { FIT_COOKIE, readFit } from "./fit";

const colours: Record<string, string> = {
  light: "color-scheme:light;--bg:#f3f5fc;--ink:#10153a;--act:#2438c9",
  dark: "color-scheme:dark;--bg:#0e1230;--ink:#f4f5ff;--act:#b3bdff",
  yellow: "color-scheme:dark;--bg:#000;--ink:#fff200;--act:#fff",
};
const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The page people see when a form can't be handled. Next.js shows error.tsx for pages only, so without this a form would
 * end on the browser's own "HTTP ERROR 500". It stands alone and never uses the database, which may be what is broken.
 */
export function sorryPage(back: string, cookieHeader: string | null): Response {
  const raw = cookieHeader?.split(/;\s*/).find((c) => c.startsWith(`${FIT_COOKIE}=`))?.slice(FIT_COOKIE.length + 1);
  let fit = readFit(undefined);
  try {
    fit = readFit(raw && decodeURIComponent(raw));
  } catch {} // a broken cookie: use the standard look
  const colour = fit.colour === "auto" ? `:root{${colours.light}}@media(prefers-color-scheme:dark){:root{${colours.dark}}}` : `:root{${colours[fit.colour]}}`;
  const space = fit.space === "wide" ? "body{line-height:2;word-spacing:.16em;letter-spacing:.03em}" : "";
  const html = `<!doctype html>
<html lang="en-NG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Error: something went wrong on our side | BridgeX</title>
<style>${colour}html{font-size:${fit.size}%}body{margin:0;background:var(--bg);color:var(--ink);font:1.125rem/1.55 Verdana,sans-serif;overflow-wrap:break-word}main{max-width:44rem;margin:0 auto;padding:2.5rem 1.25rem}h1{line-height:1.2;margin:0}a{color:var(--act);display:inline-block;padding:.35rem 0}:focus-visible{outline:.2rem solid var(--ink);outline-offset:.2rem}${space}</style>
</head><body><main><h1>Something went wrong on our side</h1>
<p>It isn&rsquo;t anything you did. What you just sent may not have been saved. Please wait a minute, then try again.</p>
<p><a href="${safe(back)}">Go back and try again</a></p><p><a href="/">Go to the start</a></p></main></body></html>`;
  return new Response(html, { status: 500, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
