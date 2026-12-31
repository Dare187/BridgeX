/**
 * Walks through BridgeX as a new person, checking every page as it goes. Needs a running site with an EMPTY TEST DATABASE:
 *   npm run build && LOCAL_DB=memory:// npm start      then, in another window:  npm run check-access
 * On each page: automated WCAG 2.2 A and AA checks, one h1, focus on messages, a visible focus ring on every stop, nothing cut off or
 * scrolling sideways at 320px wide or at 200% text. It can't replace a person who uses a screen reader.
 * Set TEAM_EMAIL and TEAM_PASSWORD for an account made with `npm run make-team` to check the team pages too.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const SITE = process.env.SITE ?? "http://localhost:3000";
const SHOTS = process.env.SHOTS;
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const problems = [];
const seen = [];
const bad = (where, what) => problems.push(`${where}: ${what}`);
const expect = (ok, where, what) => ok || bad(where, what);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
context.setDefaultTimeout(10_000);
const page = await context.newPage();
page.on("pageerror", (e) => bad(page.url(), `script error ${e.message}`));

async function audit(name) {
  seen.push(name);
  await page.waitForLoadState("networkidle");
  await page.evaluate(axe);
  const result = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }));
  for (const v of result.violations) bad(name, `${v.id}: ${v.nodes.slice(0, 2).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`);
  expect((await page.locator("h1").count()) === 1, name, "needs exactly one h1");
  expect(/\| BridgeX$|^BridgeX/.test(await page.title()), name, `odd title "${await page.title()}"`);
  const stops = await page.evaluate(() => {
    const list = [...document.querySelectorAll("a[href],button,summary,input:not([type=hidden]),textarea")].filter((e) => e.checkVisibility());
    const hidden = list.filter((e) => {
      e.focus({ focusVisible: true });
      const s = getComputedStyle(e);
      return document.activeElement !== e || s.outlineStyle === "none" || parseFloat(s.outlineWidth) < 2;
    });
    const small = list.filter((e) => { const r = e.getBoundingClientRect(); return !e.closest("p,li,dd,.skip,.message") && Math.min(r.width, r.height) < 24; });
    document.activeElement?.blur();
    return { hidden: hidden.map((e) => e.outerHTML.slice(0, 80)), small: small.map((e) => e.outerHTML.slice(0, 80)) };
  });
  stops.hidden.forEach((h) => bad(name, `no focus ring on ${h}`));
  stops.small.forEach((h) => bad(name, `target under 24px: ${h}`));
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await page.setViewportSize({ width: 320, height: 640 });
  expect((await wide()) <= 0, name, "scrolls sideways at 320px");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => (document.documentElement.dataset.size = "200"));
  expect((await wide()) <= 0, name, "scrolls sideways at 200% text");
  await page.evaluate(() => (document.documentElement.dataset.size = "100"));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name.replace(/\W+/g, "-")}.png`, fullPage: true });
}
const open = async (path, name) => (await page.goto(SITE + path), audit(name));
/** Press a button with the keyboard, then check that focus landed on the message about it. */
async function send(button, name, box = "#notice") {
  const b = page.getByRole("button", { name: button }).first();
  await b.focus();
  await Promise.all([page.waitForEvent("load"), page.keyboard.press("Enter")]);
  if (box) {
    await page.waitForFunction((s) => document.activeElement?.matches(s), box, { timeout: 5000 }).catch(() => bad(name, `focus is not on ${box}`));
    if (box === "#problem") expect((await page.title()).startsWith("Error: "), name, "title doesn't start with Error");
  }
  await audit(name);
}

try {
  await open("/", "home");
  await page.keyboard.press("Tab");
  expect((await page.evaluate(() => document.activeElement.textContent)).startsWith("Skip"), "home", "first Tab stop is not the skip link");
  await open("/privacy", "privacy");
  await open("/fit", "fit");
  await open("/signin", "sign in");
  await send("Sign in", "sign in wrong", "#problem");
  await open("/reset?token=x", "reset");
  await open("/nothing-here", "not found");
  await open("/join", "join");
  await page.getByLabel("What should we call you?").fill("Ada");
  await page.getByLabel("Email address").fill(`ada${Date.now()}@example.com`);
  await page.getByLabel("Under 18", { exact: true }).check();
  await page.locator("#f-password").fill("small chops at noon");
  await send("Create account", "join under 18 without guardian", "#problem");
  expect((await page.getByLabel("What should we call you?").inputValue()) === "Ada", "join", "lost what was typed");
  await page.getByLabel("18 or older", { exact: true }).check();
  await page.locator("#f-password").fill("small chops at noon");
  await send("Create account", "today new");

  await open("/discover", "discover");
  await send("Find the skills", "discover empty", "#problem");
  await page.getByLabel("My own business or side hustle").check();
  await page.getByLabel("What did you do?").fill("I sold small chops at weekends. I took orders on WhatsApp Business and kept a record of who had paid. I also wrote the posts for our church newsletter.");
  await send("Find the skills", "skills to check");
  await send("Save my choices", "skills unanswered", "#problem");
  for (const yes of await page.getByLabel("Yes, keep it").all()) await yes.check();
  await send("Save my choices", "skills kept");

  await open("/learn", "learn");
  await open("/learn/writing", "route");
  await send("Start this route", "step 1");
  await send("Send and open", "step empty", "#problem");
  await page.getByLabel("Tell us what you made").fill("Before: utilise the facility. After: use the hall. I changed four words.");
  await page.getByLabel("Put it in bold").check();
  await send("Send and open", "step wrong answer", "#problem");
  expect((await page.getByLabel("Tell us what you made").inputValue()).includes("use the hall"), "step", "lost what was typed");
  await page.getByLabel("Write it in full the first time").check();
  await send("Send and open", "step 2");
  await open("/learn/writing/article", "locked step goes to the route");
  expect(page.url().endsWith("/learn/writing"), "locked step", "opened too early");

  await open("/tools", "tools");
  await open("/tools/mine", "needs");
  await page.getByLabel("I use, or want to learn, a screen reader").check();
  await send("Save", "needs without agreeing", "#problem");
  await page.getByLabel(/^I agree to BridgeX/).check();
  await send("Save", "tools that fit");
  await open("/barriers?place=A+lesson", "report");
  await page.getByLabel("What went wrong?").fill("TalkBack could not read the code box.");
  await send("Send to the team", "report sent");

  if (process.env.TEAM_EMAIL) {
    const ada = await context.storageState();
    await context.clearCookies();
    await page.goto(`${SITE}/signin?next=/team`);
    await page.getByLabel("Email address").fill(process.env.TEAM_EMAIL);
    await page.locator("#f-password").fill(process.env.TEAM_PASSWORD);
    await send("Sign in", "team", null);
    await open("/team/opportunity", "team add");
    await send("Save", "team add empty", "#problem");
    const fill = async (l, v) => page.getByLabel(l, { exact: false }).first().fill(v);
    await fill("Title", "TEST LISTING Junior content writer");
    await fill("Who is offering it?", "Test organisation");
    await page.getByLabel("Part-time job").check();
    await page.getByLabel("Remote", { exact: true }).check();
    await fill("Place", "Anywhere in Nigeria");
    await fill("What is it?", "Made up for testing. Write two short articles a week.");
    await fill("Skills they want", "Writing, Social media");
    await page.locator("#f-access").fill("Works with a screen reader. Interviews by phone or in writing.");
    await fill("How to apply", "This is a test. There is nothing to apply for.");
    await send("Save", "team saved");
    await open("/team/barriers", "team problems");
    await page.getByRole("link", { name: "A lesson" }).first().click();
    await page.waitForURL(/id=/);
    await audit("team problem");
    await page.getByLabel("Being worked on").check();
    await fill("Reply to the person", "Thank you. We are looking for another lesson.");
    await send("Save", "team replied");
    await context.clearCookies();
    await context.addCookies(ada.cookies);
    await open("/work", "work");
    expect(await page.getByText("Fits you: ").count(), "work", "no match shown");
    await page.getByRole("link", { name: /TEST LISTING/ }).first().click();
    await page.waitForURL(/\/work\//);
    await audit("opportunity");
    await send("I have applied", "applied");
    await open("/barriers", "reply shown");
    expect(await page.getByText("Reply from the team").count(), "barriers", "no reply shown");
    const asAda = await page.goto(`${SITE}/team`);
    expect(asAda.status() === 404 || (await page.getByText("We can’t find that page").count()), "team", "open to people outside the team");
  } else await open("/work", "work empty");

  await open("/earn", "earn");
  await page.getByLabel("What is the work?").fill("Newsletter writer");
  await page.getByLabel("Who pays you?").fill("A private client");
  await page.getByLabel("Freelance or contract").check();
  await page.getByLabel("When did you start?").fill("2026-12-01");
  await page.getByLabel(/^Count me/).check();
  await send("Record this work", "earned");
  await open("/me/profile", "work profile");
  expect(!(await page.getByText("What helps me do my best work").count()), "work profile", "shows needs without permission");
  await open("/path", "path");
  await open("/today", "today");

  await open("/fit", "fit signed in");
  for (const c of ["Dark", "Yellow on black"]) {
    await page.goto(`${SITE}/fit`);
    await page.getByLabel(c, { exact: true }).check();
    await send("Save", `fit ${c}`);
    for (const p of ["/today", "/path", "/learn/writing", "/discover/skills"]) await open(p, `${c} ${p}`);
  }
  const foreign = await context.request.post(`${SITE}/do/delete-account`, { headers: { origin: "https://example.com" }, form: { sure: "yes" } });
  expect(foreign.status() === 403, "forms", "accepts forms from other sites");

  // Every form must work with scripts off.
  const plain = await browser.newContext({ javaScriptEnabled: false, storageState: await context.storageState() });
  const p2 = await plain.newPage();
  await p2.goto(`${SITE}/discover/skills`);
  await p2.getByLabel("Skill", { exact: true }).fill("Braille");
  await p2.getByRole("button", { name: "Add this skill" }).click();
  expect(await p2.getByText("Added Braille.").count(), "no scripts", "form didn't work");
  await plain.close();

  await open("/me", "me");
  await send("Delete my account", "delete unconfirmed", "#problem");
  await page.getByLabel("Yes, delete everything").check();
  await send("Delete my account", "deleted");
} catch (e) {
  bad(page.url(), `stopped: ${e.message.split("\n").slice(0, 3).join(" ")}`);
}
await browser.close();
console.log(`Checked ${seen.length} pages and states.`);
console.log(problems.length ? `${problems.length} problems:\n- ${problems.join("\n- ")}` : "No problems found.");
process.exit(problems.length ? 1 : 0);
