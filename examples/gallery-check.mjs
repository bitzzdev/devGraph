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
  await page.goto(base.href);
  const panel = page.locator(".gallery-panel");
  assert.equal(await panel.getByRole("tree").count(), 3);
  const tree = (name) => panel.getByRole("tree", { name, exact: true });
  assert.ok((await panel.boundingBox()).height <= 180);
  const category = tree("Category");
  const branch = category.locator(".dg-branch").filter({ hasText: "General" });
  await branch.hover();
  assert.equal(await branch.getAttribute("data-lit"), "true");
  const search = tree("Graph style").getByRole("searchbox");
  await search.fill("Thunder");
  await search.press("Enter");
  assert.equal(await page.locator('figure [data-style="Thunder"]').count(), 2);
  await tree("Graph style").getByRole("searchbox").fill("Koi");
  await tree("Graph style").getByText("Koi", { exact: true }).click();
  await tree("Animation").getByText("Sun · Implode", { exact: true }).click();
  await panel
    .getByLabel("Art variant", { exact: true })
    .selectOption("Pixelated");
  assert.equal(
    await page
      .locator(
        'figure [data-style="Koi"][data-effect="Sun"][data-variant="Pixelated"][data-theme="dark"][data-ui="Square"]',
      )
      .count(),
    2,
  );
  await panel.getByLabel("Animation mode", { exact: true }).selectOption("Off");
  assert.equal(await page.locator('figure [data-motion="false"]').count(), 2);
  await panel
    .getByLabel("Animation mode", { exact: true })
    .selectOption("Single");
  for (const width of [375, 970, 1210]) {
    await page.setViewportSize({ width, height: 820 });
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      String(width),
    );
  }
  await page.goto(base + "?effect=All");
  const charts = await page
    .locator('[aria-label="Chart"] option')
    .allTextContents();
  assert.equal(new Set(charts).size, 24);
  for (const chart of charts)
    for (const variant of ["HD", "Pixelated"]) {
      await page.goto(
        base + "?" + new URLSearchParams({ chart, variant, effect: "All" }),
      );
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
