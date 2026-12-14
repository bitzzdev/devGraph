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
  assert.equal(await panel.getByRole("tree").count(), 5);
  const tree = (name) => panel.getByRole("tree", { name, exact: true });
  assert.ok((await panel.boundingBox()).height <= 180);
  const typeface = page.getByLabel("Typeface");
  assert.equal(await typeface.inputValue(), "JetBrains Mono Variable");
  for (const family of ["Paper Mono", "JetBrains Mono Variable"]) {
    await typeface.selectOption(family);
    assert.ok(
      await page.evaluate(async (name) => {
        const loaded = await document.fonts.load('12px "' + name + '"');
        return (
          loaded.length > 0 &&
          Array.from(
            document.querySelectorAll(
              ".gallery :is(button,select,input,small,.dg-date,.dg-total i)",
            ),
          ).every(
            (el) =>
              getComputedStyle(el)
                .fontFamily.split(",")[0]
                .replaceAll('"', "") === name,
          )
        );
      }, family),
      family,
    );
  }
  const hex = panel.getByLabel("Custom hex");
  assert.equal(await hex.inputValue(), "#57adff");
  await tree("Color").getByText("Orange", { exact: true }).click();
  assert.equal(await hex.inputValue(), "#f47c30");
  await hex.fill("bad!");
  assert.equal(await hex.getAttribute("aria-invalid"), "true");
  await hex.press("Escape");
  assert.equal(await hex.inputValue(), "#f47c30");
  await hex.fill("a4f");
  await hex.press("Enter");
  assert.equal(await hex.inputValue(), "#aa44ff");
  await hex.fill("#b124fe");
  await page.reload();
  assert.equal(await hex.inputValue(), "#b124fe");
  assert.equal(
    await page
      .locator("[data-palette=Color] .devgraph")
      .evaluate((n) => n.style.getPropertyValue("--dg-accent")),
    "#b124fe",
  );
  await tree("Graph style").getByRole("searchbox").fill("Calendar");
  await tree("Graph style").getByText("Calendar", { exact: true }).click();
  for (const [label, days] of [
    ["7 days", 7],
    ["1 year", 365],
    ["90 days", 90],
    ["30 days", 30],
  ]) {
    await tree("Date range").getByText(label, { exact: true }).click();
    assert.equal(await page.locator("figure .calendar i").count(), 2 * days);
    assert.equal(new URL(page.url()).searchParams.get("days"), String(days));
  }
  const lengths = await tree("Graph style")
    .locator(".dg-trace")
    .evaluateAll((paths) => paths.map((path) => path.getTotalLength()));
  assert.ok(
    lengths.length > 10 && Math.max(...lengths) - Math.min(...lengths) < 0.01,
  );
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
