import { describe, expect, it } from "vitest";
import { findSkills } from "@/lib/find-skills";

const names = (s: string) => findSkills(s).map((f) => f.name);

describe("findSkills", () => {
  it("backs every skill with words copied from the story", () => {
    const story = "I sold small chops at weekends. I kept a record of who had paid. We used WhatsApp Business for orders.";
    const found = findSkills(story);
    expect(found.map((f) => f.name)).toEqual(expect.arrayContaining(["Selling", "Keeping records", "Social media", "Cooking and baking"]));
    for (const f of found) expect(story).toContain(f.quote);
  });
  it("never invents: nothing recognised means nothing found", () => expect(findSkills("I sat under the tree and rested all day.")).toEqual([]));
  it("ignores wishes and things people can't do", () => {
    expect(names("I want to learn baking.")).toEqual([]);
    expect(names("I can’t sew.")).toEqual([]);
    expect(names("I can't sew but I bake cakes.")).toEqual(["Cooking and baking"]);
  });
  it("finds each skill once", () => expect(names("I taught maths. I taught English.")).toEqual(["Teaching and tutoring"]));
});
