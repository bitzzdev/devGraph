import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { animate } from "./animate.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1210, height: 1040 },
    reducedMotion: "no-preference",
  });
  const base = new URL(
    "/examples",
    process.env.BASE_URL || "http://localhost:3000",
  );
  await page.goto(base + "?effect=All");
  const charts = await page
    .getByLabel("Chart", { exact: true })
    .locator("option")
    .allTextContents();
  const { CHART, EFFECT, VARIANT, OUT = "examples/gallery" } = process.env;
  for (const input of [CHART, EFFECT])
    if (input && input !== "All") assert.ok(charts.includes(input), input);
  if (VARIANT) assert.ok(["HD", "Pixelated"].includes(VARIANT));
  await mkdir(OUT, { recursive: true });
  for (const chart of CHART && CHART !== "All" ? [CHART] : charts) {
    for (const effect of EFFECT === "All" ? charts : [EFFECT || chart]) {
      for (const variant of VARIANT ? [VARIANT] : ["HD", "Pixelated"]) {
        const file = OUT + "/" + [chart, effect, variant].join("-") + ".gif";
        await page.goto(
          base + "?" + new URLSearchParams({ chart, effect, variant }),
        );
        const pair = page.locator(".gallery-pair");
        assert.equal(
          await pair
            .locator(
              `[data-style="${chart}"][data-effect="${effect}"][data-variant="${variant}"]`,
            )
            .count(),
          2,
        );
        await page.addStyleTag({
          content: ".gallery-pair{content-visibility:visible}",
        });
        assert.ok(
          await pair
            .locator(".dg-scroll,.calendar")
            .evaluateAll((nodes) =>
              nodes.every((n) => n.scrollWidth <= n.clientWidth + 1),
            ),
          file + " clipped",
        );
        const frame = page.locator(".gallery-frame");
        await page.waitForFunction(
          () =>
            document.querySelectorAll('.gallery-panel [aria-selected="true"]')
              .length === 5,
        );
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve(null)),
              ),
            ),
        );
        await animate(frame, file);
      }
    }
  }
} finally {
  await browser.close();
}
