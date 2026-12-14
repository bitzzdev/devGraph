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
  const allStyles = await picker
    .locator("option")
    .evaluateAll((nodes) => nodes.map((n) => n.value));
  const classic = await picker
    .locator('optgroup[label="General"] option')
    .allTextContents();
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
  const dropdown = (name) => p.getByRole("combobox", { name, exact: true });
  const action = dropdown("Animation mode");
  await action.selectOption("Single");
  await dropdown("Animation").selectOption("Serpent");
  await dropdown("Category").selectOption("General");
  assert.equal(await picker.locator("option").count(), 8);
  assert.equal(await dropdown("Animation").locator("option").count(), 24);
  await picker.selectOption("Line");
  assert.ok((await tracks()).includes("dg-eat-chart"));
  await dropdown("Category").selectOption("All");
  await click("Use searchable trees");
  const tree = (name) => p.getByRole("tree", { name, exact: true });
  await tree("Date range").getByText("7 days", { exact: true }).click();
  assert.equal(
    await p.locator(".ranges [aria-pressed=true]").innerText(),
    "7D",
  );
  assert.equal(await p.locator(".number small").innerText(), "last 7 days");
  await click("1Y");
  assert.equal(
    await tree("Date range").locator("[aria-selected=true]").innerText(),
    "1 year",
  );
  await click("90D");
  await tree("Category").getByText("Demon Slayer", { exact: true }).click();
  await tree("Graph style").getByRole("searchbox").fill("mist");
  await tree("Graph style").getByText("Mist", { exact: true }).click();
  await tree("Animation").getByText("Koi · Arc", { exact: true }).click();
  assert.equal(await p.locator(".devgraph").getAttribute("data-style"), "Mist");
  assert.equal(await p.locator(".devgraph").getAttribute("data-effect"), "Koi");
  const checkInk = async () => {
    const ink = await p
      .locator(".elements")
      .evaluate((el) => getComputedStyle(el).color);
    for (const prop of ["color", "stroke"]) {
      const sel =
        prop === "color" ? ".dg-twig[aria-selected=true]" : ".dg-trace";
      const colors = await p
        .locator(sel)
        .evaluateAll(
          (nodes, prop) => [
            ...new Set(nodes.map((n) => getComputedStyle(n)[prop])),
          ],
          prop,
        );
      assert.deepEqual(colors, [ink]);
    }
    const search = tree("Graph style").getByRole("searchbox");
    await search.focus();
    assert.equal(
      await search.evaluate((el) => getComputedStyle(el).borderTopColor),
      ink,
    );
  };
  await checkInk();
  for (const preset of ["Orange", "Blue", "B&W"]) {
    await click(preset);
    await checkInk();
  }
  await click("Light");
  await checkInk();
  await click("Dark");
  await click("Category collapse");
  assert.equal(await tree("Graph style").count(), 1);
  await click("Category expand");
  await click("Use dropdowns");
  await dropdown("Category").selectOption("All");

  for (const art of ["HD", "Pixelated"]) {
    await variant.selectOption(art);
    for (const style of allStyles) {
      await picker.selectOption(style);
      await p.locator(".devgraph").waitFor();
      await p.evaluate(
        async ({ style, allStyles }) => {
          const graph = document.querySelector(".devgraph");
          const menu = graph.querySelector('[aria-label="Animation"]');
          const tracks = new Set();
          for (const effect of allStyles) {
            menu.value = effect;
            menu.dispatchEvent(new Event("change", { bubbles: true }));
            await Promise.resolve();
            if (
              graph.dataset.effect !== effect ||
              graph.dataset.style !== style
            )
              throw Error(style + " / " + effect);
            const target = graph.querySelector(
              ".dg-active .dg-total i,.dg-gridline,.dg-day,.dg-slice",
            );
            if (!target) throw Error("Missing target " + style);
            if (style !== effect || graph.querySelector(".elements"))
              tracks.add(getComputedStyle(target).animationName);
          }
          if (tracks.has("none") || tracks.size < 23)
            throw Error(style + " " + [...tracks]);
        },
        { style, allStyles },
      );
    }
  }
  await action.selectOption("Off");
  assert.equal((await tracks()).length, 0);
  await action.selectOption("Single");
  await picker.selectOption("Wind");
  await dropdown("Animation").selectOption("Wind");
  await p.getByText("Visible graph parts").click();
  const hide = async (name) =>
    p.getByRole("checkbox", { name, exact: true }).uncheck();
  for (const [part, selector] of Object.entries({
    artwork: ".stage",
    numbers: ".dg-total",
    labels: ".dg-date",
    baseline: ".dg-line",
    particles: ".dg-motes",
    categoryPicker: '[aria-label="Category"]',
    stylePicker: '[aria-label="Graph style"]',
    animationPicker: '[aria-label="Animation"]',
    animationModePicker: '[aria-label="Animation mode"]',
    rangePicker: '[aria-label="Date range"]',
    colorPicker: '[aria-label="Color"]',
    hexInput: '[aria-label="Custom hex"]',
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
