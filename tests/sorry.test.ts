import { describe, expect, it } from "vitest";
import { sorryPage } from "@/lib/sorry";
import { writeFit, readFit } from "@/lib/fit";

describe("the page shown when a form fails", () => {
  it("is a real page with a title and a way back", async () => {
    const r = sorryPage("/join?next=%2Ftoday", null);
    const html = await r.text();
    expect(r.status).toBe(500);
    expect(r.headers.get("content-type")).toContain("text/html");
    expect(html).toContain("<title>Error: ");
    expect(html).toContain('href="/join?next=%2Ftoday"');
  });
  it("keeps the person's text size and colours", async () => {
    const cookie = `x=1; bx_fit=${encodeURIComponent(writeFit({ ...readFit(undefined), size: "200", colour: "yellow" }))}`;
    const html = await sorryPage("/", cookie).text();
    expect(html).toContain("font-size:200%");
    expect(html).toContain("#fff200");
  });
  it("escapes the way back and survives a broken cookie", async () => {
    const html = await sorryPage('/"><script>x</script>', "bx_fit=%E0%A4%A").text();
    expect(html).not.toContain("<script>");
  });
});
