# GitHub contributions · @bitzzzdev

[33 animated GIFs](animated/README.md) · [Static previews](showcase/README.md)

The 150 classic chart screenshots use [@bitzzzdev’s public GitHub activity](https://github.com/bitzzzdev) from December 14, 2025 through December 13, 2026. The [snapshot](bitzzzdev.json) contains 1,065 contributions across repositories, including activity beyond commits.

Choose a style for all six colors and available ranges. Calendar always shows one year.

| Style | 7 days | 30 days | 90 days | 1 year |
| --- | --- | --- | --- | --- |
| [Area](area/README.md) | [7d](area/README.md#7d) | [30d](area/README.md#30d) | [90d](area/README.md#90d) | [1y](area/README.md#1y) |
| [Line](line/README.md) | [7d](line/README.md#7d) | [30d](line/README.md#30d) | [90d](line/README.md#90d) | [1y](line/README.md#1y) |
| [Bars](bars/README.md) | [7d](bars/README.md#7d) | [30d](bars/README.md#30d) | [90d](bars/README.md#90d) | [1y](bars/README.md#1y) |
| [Candles](candles/README.md) | [7d](candles/README.md#7d) | [30d](candles/README.md#30d) | [90d](candles/README.md#90d) | [1y](candles/README.md#1y) |
| [Pie](pie/README.md) | [7d](pie/README.md#7d) | [30d](pie/README.md#30d) | [90d](pie/README.md#90d) | [1y](pie/README.md#1y) |
| [Calendar](calendar/README.md) | — | — | — | [1y](calendar/README.md#1y) |
| [Dots](dots/README.md) | [7d](dots/README.md#7d) | [30d](dots/README.md#30d) | [90d](dots/README.md#90d) | [1y](dots/README.md#1y) |

![30-day area chart in emerald](area/30d-emerald.png)
![One-year contribution calendar in violet](calendar/1y-violet.png)

## Reproduce the gallery

Run `npm ci`, `npx playwright install chromium`, then `npm run dev`. In another terminal run `npm run examples` at the repository root. Set BASE_URL for a different server or CHROMIUM_PATH for an existing Chromium installation.

Playwright fixes the clock at the snapshot date, supplies the stored counts through a mocked activity response, checks totals, and labels each chart with its source and preset. The custom color picker accepts arbitrary hex values outside this preset gallery.

Run `SHOWCASE=1 npm run examples` for the 33 dark previews. The regular command captures all 558 style, preset color and range combinations. Set CAPTURE_STYLES to a comma-separated list to limit it to selected styles.

With FFmpeg installed, run `GIFS=1 npm run examples` to rebuild the animated gallery. Playwright samples CSS animations at 48 points per loop. The four-second GIFs synchronize motion cycles for clean loops, so playback speed can differ from the live graph.

The animated and static galleries include 16 HD and Pixelated pairs plus Wave. Use `VARIANT=Pixelated GIFS=1 npm run examples` to regenerate only the pixel sprites or `VARIANT=HD GIFS=1 npm run examples` for HD and Wave.
