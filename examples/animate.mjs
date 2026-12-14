import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
// Sample a whole cycle per track so different CSS durations loop together.
export async function animate(card, path) {
  const page = card.page();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const clip = await card.boundingBox();
  const frames = [];
  for (let i = 0; i < 32; i++) {
    const tracks = await card.evaluate((node, t) => {
      const animations = node.getAnimations({ subtree: true });
      for (const animation of animations) {
        animation.pause();
        const { duration, direction } = animation.effect.getTiming();
        // The sun repeats every 30 degrees, the two-tone flower every 120.
        let cycles = direction === "alternate" ? 2 : 1;
        if (animation.effect.target.matches(".orbit"))
          cycles =
            duration === 24000 &&
            animation.effect.target.querySelectorAll("path").length === 12
              ? 1 / 6
              : 1 / 3;
        if (animation.effect.target.matches(".seal-ring")) cycles = 1 / 6;
        if (animation.animationName === "dg-chomp") cycles = 10;
        if (
          animation.animationName === "dg-flap" ||
          animation.animationName === "dg-pulse"
        )
          cycles = 4;
        animation.currentTime = t * duration * cycles;
      }
      return animations.length;
    }, i / 32);
    assert.ok(tracks > 0, path);
    frames.push(await page.screenshot({ clip }));
  }
  assert.ok(!frames[0].equals(frames[15]), path);
  execFileSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-framerate",
      "8",
      "-f",
      "image2pipe",
      "-vcodec",
      "png",
      "-i",
      "pipe:0",
      "-filter_complex_threads",
      "1",
      "-filter_complex",
      "scale=1138:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none",
      "-loop",
      "0",
      path,
    ],
    { input: Buffer.concat(frames) },
  );
  console.log(path);
}
