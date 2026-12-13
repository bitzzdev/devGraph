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
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
  await click("Light");
  await click("Rounded UI");
  await click("Get code");
  assert.match(await p.locator("pre").innerText(), /JetBrains Mono Variable/);
} finally {
  await browser.close();
}
