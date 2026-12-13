import { chromium } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const counts = JSON.parse(await readFile("examples/bitzzzdev.json", "utf8"));
const end = Object.keys(counts).sort().at(-1);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1180, height: 850 },
    timezoneId: "UTC",
  });
  await page.clock.setFixedTime(new Date(end + "T12:00Z"));
  await page.route("**/api/activity", (route) =>
    route.fulfill({ json: [{ name: "@bitzzzdev", counts }] }),
  );
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  await page.locator("select").selectOption({ label: "@bitzzzdev" });
  const card = page.locator("article").first();
  const styles = await page.locator(".tiles button").allTextContents();
  const colors = await page
    .locator(".palette button")
    .evaluateAll((nodes) => nodes.map((b) => b.title));
  const ranges = await page.locator(".ranges button").allTextContents();
  let num = 0;
  for (const style of styles) {
    await page.locator(".tiles").getByText(style, { exact: true }).click();
    const dir = style.toLowerCase();
    await mkdir("examples/" + dir, { recursive: true });
    let md =
      "# " +
      style +
      " · @bitzzzdev\n\n[All styles](../README.md) · GitHub contributions through " +
      end +
      "\n";
    for (const range of style === "Calendar" ? ["1Y"] : ranges) {
      if (style !== "Calendar")
        await page.locator(".ranges").getByText(range, { exact: true }).click();
      const n = range === "1Y" ? 365 : parseInt(range);
      const total = Object.values(counts)
        .slice(-n)
        .reduce((a, b) => a + b);
      assert.equal(
        await card
          .locator(".number")
          .evaluate((el) => parseInt(el.innerText.replaceAll(",", ""))),
        total,
      );
      md += "\n## " + range + "\n\n";
      for (const color of colors) {
        await page.getByRole("button", { name: color, exact: true }).click();
        await page.mouse.move(0, 0);
        await card
          .locator(".metric")
          .evaluate(
            (el, label) => (el.textContent = label),
            "@bitzzzdev   /   GitHub contributions   ·   " +
              style +
              "   ·   " +
              color,
          );
        await card
          .locator(".number small")
          .evaluate(
            (el, label) => (el.textContent = label),
            n + " days ending " + end,
          );
        const file =
          range.toLowerCase() +
          "-" +
          color.toLowerCase().replace("&", "") +
          ".png";
        await card.screenshot({ path: "examples/" + dir + "/" + file });
        md +=
          "**" +
          color +
          "**\n\n![" +
          style +
          " " +
          range +
          " " +
          color +
          "](" +
          file +
          ")\n\n";
        num++;
      }
    }
    await writeFile("examples/" + dir + "/README.md", md);
    console.log(style, num);
  }
  assert.equal(num, 150);
} finally {
  await browser.close();
}
