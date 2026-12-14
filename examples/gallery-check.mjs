import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1210, height: 820 },
  });
  page.on("pageerror", (err) => {
    throw err;
  });
  const base = new URL(
    "/examples",
    process.env.BASE_URL || "http://localhost:3000",
  );
  await page.goto(base + "?effect=Sun");
  const charts = await page
    .locator('[aria-label="Chart"] option')
    .allTextContents();
  assert.equal(new Set(charts).size, 24);
  for (const chart of charts)
    for (const variant of ["HD", "Pixelated"]) {
      await page.goto(base + "?" + new URLSearchParams({ chart, variant }));
      const cards = await page.locator("figure").evaluateAll((nodes) =>
        nodes.map((node) => {
          const graph = node.querySelector(".devgraph");
          const { style, effect, variant } = graph.dataset;
          const palette = node.dataset.palette;
          return [
            style,
            effect,
            variant,
            palette,
            graph.getAnimations({ subtree: true }).length > 0,
            getComputedStyle(node).filter,
          ];
        }),
      );
      assert.equal(cards.length, 48);
      for (const effect of charts)
        for (const palette of ["Color", "BW"]) {
          assert.deepEqual(
            cards.find((c) => c[1] === effect && c[3] === palette),
            [
              chart,
              effect,
              variant,
              palette,
              true,
              palette === "BW" ? "grayscale(1)" : "none",
            ],
          );
        }
      console.log(chart, variant, cards.length);
    }
} finally {
  await browser.close();
}
