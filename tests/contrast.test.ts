import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const block = (start: string) => {
  const from = css.indexOf(start);
  return Object.fromEntries([...css.slice(from, css.indexOf("}", from)).matchAll(/--([a-z-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
};
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe.each([["light", ":root {"], ["dark", '[data-colour="dark"] {'], ["yellow", '[data-colour="yellow"] {'], ["device dark", '[data-colour="auto"] {']])("%s colours", (_, start) => {
  const c = block(start);
  it("text is at least 4.5:1", () => {
    for (const bg of ["bg", "panel"]) for (const t of ["ink", "soft", "act", "good", "bad"]) expect(ratio(c[t], c[bg]), `${t} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    expect(ratio(c["on-act"], c.act)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(c["on-mark"], c.mark)).toBeGreaterThanOrEqual(4.5);
  });
  it("borders and focus are at least 3:1", () => {
    for (const bg of ["bg", "panel"]) for (const t of ["line", "ink"]) expect(ratio(c[t], c[bg]), `${t} on ${bg}`).toBeGreaterThanOrEqual(3);
  });
});
