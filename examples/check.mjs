import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 1080 } });
  p.on("pageerror", (err) => {
    throw err;
  });
  await p.goto(process.env.BASE_URL || "http://localhost:3000");
  await p.locator(".devgraph").waitFor();
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Dark");
  await click("Square UI");
  await p.getByLabel("Typeface").selectOption({ label: "JetBrains Mono" });
  await click("Fire");
  await p.evaluate(() => document.fonts.ready);
  if (process.env.SCREENSHOT)
    await p.screenshot({ path: process.env.SCREENSHOT });
  for (const width of [1200, 375]) {
    await p.setViewportSize({ width, height: 940 });
    for (const style of await p.locator(".tiles button").allTextContents()) {
      await click(style);
      const dims = await p.evaluate(() => [
        document.body.scrollWidth,
        window.innerWidth,
      ]);
      assert.equal(dims[0], dims[1], style + " " + dims);
      if (style === "Calendar") {
        const [w, h] = await p
          .locator(".calendar i")
          .first()
          .evaluate((el) => [el.offsetWidth, el.offsetHeight]);
        console.log(width, w, h);
        assert.equal(w, h);
      }
      if (await p.locator(".stage").count())
        assert.equal(await p.locator(".stage svg").count(), 7);
    }
  }
  const picker = p.getByRole("combobox", { name: "Graph style" });
  assert.equal(await picker.locator("option").count(), 24);
  const variant = p.getByRole("combobox", { name: "Art variant" });
  await p.setViewportSize({ width: 1200, height: 950 });
  const effects = new Set();
  const allStyles = await picker.locator("option").allTextContents();
  const classic = allStyles.slice(0, 8);
  for (const style of allStyles) {
    await picker.selectOption(style);
    for (const mode of ["HD", "Pixelated"]) {
      await variant.selectOption(mode);
      assert.equal(
        await p.locator(".devgraph").getAttribute("data-variant"),
        mode,
      );
      const pixel = mode === "Pixelated";
      assert.ok(
        await p
          .locator(".devgraph")
          .evaluate((node) => node.getAnimations({ subtree: true }).length > 0),
        style + " should animate",
      );
      if (classic.includes(style)) {
        const rendered = await p.locator(".devgraph").evaluate((node) => {
          const plot = node.querySelector(".dg-cartesian");
          if (plot)
            return plot.getAttribute("shape-rendering") === "crispEdges";
          const day = node.querySelector(".calendar i");
          if (day) return getComputedStyle(day).boxShadow !== "none";
          return node
            .querySelector(".dg-slice")
            .getAttribute("d")
            .includes("h8v8");
        });
        assert.equal(rendered, pixel, style + " " + mode);
        continue;
      }
      assert.equal(
        await p.locator(".stage svg").first().getAttribute("viewBox"),
        pixel ? "0 0 16 16" : "-6 -6 112 112",
      );
      assert.equal((await p.locator(".dg-total svg").count()) > 0, pixel);
      const effect = await p
        .locator(".dg-total i")
        .first()
        .evaluate((el) => getComputedStyle(el).animationName);
      assert.notEqual(effect, "none");
      effects.add(effect);
      const sample = async (time) =>
        p.locator(".elements").evaluate((el, time) => {
          el.getAnimations({ subtree: true }).forEach((a) => {
            a.pause();
            a.currentTime = time;
          });
          return Array.from(
            el.querySelectorAll(".dg-total"),
            (b) => b.getBoundingClientRect().width,
          );
        }, time);
      if (style === "Serpent") {
        assert.equal((await sample(0)).filter((w) => w > 1).length, 7);
        assert.equal((await sample(2230)).filter((w) => w > 1).length, 4);
        assert.equal((await sample(4450)).filter((w) => w > 1).length, 0);
        assert.equal((await sample(5700)).filter((w) => w > 1).length, 7);
      }
      if (style === "Sun") {
        await sample(2450);
        const centers = await p.locator(".dg-total").evaluateAll((nodes) =>
          nodes.map((node) => {
            const box = node.getBoundingClientRect();
            return box.x + box.width / 2;
          }),
        );
        assert.ok(
          Math.max(...centers) - Math.min(...centers) < 5,
          "Counts converge",
        );
        await sample(3000);
        assert.ok(
          await p
            .locator(".dg-star")
            .evaluate((el) => Number(getComputedStyle(el).opacity) > 0.9),
        );
        await sample(3380);
        const offset = await p
          .locator(".dg-total i")
          .first()
          .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
        assert.ok(offset < -30);
        await sample(5400);
        assert.ok(
          await p
            .locator(".dg-star")
            .evaluate((el) => Number(getComputedStyle(el).opacity) === 0),
        );
      }
    }
  }
  assert.equal(effects.size, 16);
  await picker.selectOption("Area");
  assert.equal(await variant.count(), 1);
  await picker.selectOption("Fire");
  assert.equal(await variant.inputValue(), "Pixelated");
  await variant.selectOption("HD");
  assert.equal(await p.locator(".devgraph").getAttribute("data-style"), "Fire");
  assert.equal(await p.locator(".dg-line").count(), 7);
  const tracks = () =>
    p
      .locator(".devgraph")
      .evaluate((node) =>
        node.getAnimations({ subtree: true }).map((a) => a.animationName),
      );
  for (const effect of ["dg-ash", "dg-burn", "dg-fuse"])
    assert.ok((await tracks()).includes(effect));
  await picker.selectOption("Wind");
  assert.ok((await tracks()).includes("dg-blow"));
  await p.getByText("Visible graph parts").click();
  const hide = async (name) =>
    p.getByRole("checkbox", { name, exact: true }).uncheck();
  for (const [part, selector] of Object.entries({
    artwork: ".stage",
    numbers: ".dg-total",
    labels: ".dg-date",
    baseline: ".dg-line",
    particles: ".dg-motes",
    variantPicker: '[aria-label="Art variant"]',
    picker: ".dg-picker",
    plot: ".elements",
  })) {
    await hide(part);
    assert.equal(await p.locator(selector).count(), 0);
  }
  await click("Reset");
  await hide("motion");
  assert.equal((await tracks()).length, 0);
  await click("Reset");
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const style of allStyles) {
    await picker.selectOption(style);
    assert.equal((await tracks()).length, 0, style + " reduced motion");
  }
  assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
  await click("Light");
  await click("Rounded UI");
  await hide("picker");
  await click("Get code");
  assert.ok((await p.locator("pre").innerText()).includes('"picker":false'));
  assert.match(await p.locator("pre").innerText(), /JetBrains Mono Variable/);
} finally {
  await browser.close();
}
