import { animate } from "./animate.mjs";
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
  await page
    .getByLabel("Repository", { exact: true })
    .selectOption({ label: "@bitzzzdev" });
  const card = page.locator("article").first();
  const styles = await page.locator(".tiles button").allTextContents();
  if (
    process.env.CAPTURE_STYLES &&
    process.env.GIFS !== "1" &&
    process.env.SHOWCASE !== "1"
  )
    styles.splice(0, styles.length, ...process.env.CAPTURE_STYLES.split(","));
  const gifs = process.env.GIFS === "1";
  const showcase = gifs || process.env.SHOWCASE === "1";
  if (showcase) {
    await page.getByRole("button", { name: "Dark", exact: true }).click();
    await page.getByRole("button", { name: "Square UI" }).click();
    await page.emulateMedia({
      reducedMotion: gifs ? "no-preference" : "reduce",
    });
    const out = gifs ? "examples/animated" : "examples/showcase";
    await mkdir(out, { recursive: true });
    await page.locator(".ranges").getByText("7D").click();
    const extension = gifs ? "gif" : "png";
    const variants = process.env.VARIANT
      ? [process.env.VARIANT]
      : ["HD", "Pixelated"];
    await mkdir(out + "/pixelated", { recursive: true });
    let gallery = gifs
      ? "# Animated graphs\n\nPublic contributions from @bitzzzdev through December 13, 2026. Each pair uses the same data. [Static previews](../showcase/README.md)\n"
      : "# Static previews\n\nEach pair shows the same GitHub contributions for @bitzzzdev. Motion is disabled. [Animated gallery](../animated/README.md)\n";
    for (const style of styles) {
      await page.locator(".tiles").getByText(style, { exact: true }).click();
      const range =
        style === "Calendar"
          ? 365
          : ["Candles", "Bars", "Area", "Line", "Dots", "Wave"].includes(style)
            ? 30
            : 7;
      if (style !== "Calendar")
        await page
          .locator(".ranges")
          .getByText(range + "D", { exact: true })
          .click();
      await card
        .locator(".metric")
        .evaluate(
          (e, name) => (e.textContent = "@bitzzzdev · Contributions · " + name),
          style,
        );
      await card
        .locator(".number small")
        .evaluate(
          (e, date) => (e.textContent = date),
          range + " days ending " + end,
        );
      await page.mouse.move(0, 0);
      const file = style + "." + extension;
      gallery += "\n## " + style + "\n\n";
      gallery +=
        "| HD | Pixelated |\n| --- | --- |\n| ![" +
        style +
        " HD](" +
        file +
        ") | ![" +
        style +
        " Pixelated](pixelated/" +
        file +
        ") |\n";
      for (const variant of variants) {
        await page.getByLabel("Art variant").selectOption(variant);
        const path = out + (variant === "HD" ? "/" : "/pixelated/") + file;
        if (gifs) await animate(card, path);
        else await card.screenshot({ path });
      }
    }
    if (variants.includes("HD")) await writeFile(out + "/README.md", gallery);
  } else {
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
          await page
            .locator(".ranges")
            .getByText(range, { exact: true })
            .click();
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
    assert.equal(
      num,
      styles.reduce(
        (n, s) => n + (s === "Calendar" ? 1 : ranges.length) * colors.length,
        0,
      ),
    );
  }
} finally {
  await browser.close();
}
