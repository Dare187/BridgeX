import { describe, expect, it } from "vitest";
import { fitOptions, readFit, writeFit } from "@/lib/fit";
import { matchingSkills, rank } from "@/lib/match";
import { needs, tools } from "@/lib/needs";
import { nextStep, routeDays, routes } from "@/lib/routes";
import type { Opportunity } from "@/lib/schema";
import { checkPassword, hashPassword } from "@/lib/secrets";

const job = (o: Partial<Opportunity>): Opportunity => ({ id: "1", title: "", org: "", kind: "", mode: "", place: "", about: "", skills: ["Content writing"], access: "", applyUrl: null, applyHow: "", deadline: null, adultOnly: false, open: true, createdAt: "2027-01-01", ...o });

describe("matching", () => {
  it("explains a match with the person's own skill", () => expect(matchingSkills(["Content writer"], ["Writing", "Music"])).toEqual(["Writing"]));
  it("doesn't match on filler words", () => expect(matchingSkills(["Good basic skills"], ["Basic cooking skills"])).toEqual([]));
  it("hides closed, expired and adults-only listings", () => {
    const list = [job({ id: "ok" }), job({ id: "closed", open: false }), job({ id: "late", deadline: "2027-01-01" }), job({ id: "adult", adultOnly: true })];
    expect(rank(list, [], false, "2027-01-02").map((r) => r.o.id)).toEqual(["ok"]);
    expect(rank(list, [], true, "2027-01-01").map((r) => r.o.id).sort()).toEqual(["adult", "late", "ok"]);
  });
  it("puts the best fit first", () => expect(rank([job({ id: "a", skills: ["Sewing"] }), job({ id: "b" })], ["Writing"], true, "2027-01-01")[0].o.id).toBe("b"));
});

describe("routes", () => {
  it("have unique ids, https lessons and a real answer to every question", () => {
    expect(new Set(routes.map((r) => r.id)).size).toBe(routes.length);
    for (const r of routes) {
      expect(new Set(r.steps.map((s) => s.id)).size).toBe(r.steps.length);
      for (const s of r.steps) {
        expect(s.lesson.url).toMatch(/^https:\/\//);
        expect(s.options[s.answer]).toBeTruthy();
      }
    }
  });
  it("open one step at a time and take fewer days with more time", () => {
    const r = routes[0];
    expect(nextStep(r, new Set())).toBe(r.steps[0]);
    expect(nextStep(r, new Set([r.steps[0].id]))).toBe(r.steps[1]);
    expect(nextStep(r, new Set(r.steps.map((s) => s.id)))).toBeNull();
    expect(routeDays(r, 120)).toBeLessThan(routeDays(r, 30));
  });
});

it("every need except 'nothing' and step-free places has a tool", () => {
  for (const n of needs) if (!["none", "step-free"].includes(n.id)) expect(tools.some((t) => t.for.includes(n.id)), n.id).toBe(true);
});

it("display settings survive a round trip and ignore nonsense", () => {
  const fit = { ...readFit(undefined), size: "200", colour: "yellow" };
  expect(readFit(writeFit(fit))).toEqual(fit);
  expect(readFit("size=900&colour=<script>").size).toBe(fitOptions.size[0][0]);
});

it("passwords check out only when right", async () => {
  const stored = await hashPassword("small chops at noon");
  expect(await checkPassword("small chops at noon", stored)).toBe(true);
  expect(await checkPassword("small chops at night", stored)).toBe(false);
});
