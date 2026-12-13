---
name: devgraph
description: Integrate, customize, or troubleshoot devGraph in React and Next.js. Use when asked to add devGraph, connect a repository activity chart to Git data, build a contribution calendar, or configure HD and Pixelated graphs with animated counts, style controls, and reduced motion.
---

# Implement devGraph

## Find the integration point

Inspect the target project's package manager, routes, existing chart components, and data source. Reuse an existing devGraph installation when present. Identify whether the user needs the reusable chart, a custom control panel, or the full playground. Use the chart alone for a dashboard or portfolio.

## Install the component

Use the package manager already used by the target app to add `@fontsource-variable/jetbrains-mono`. This component is distributed as source. Do not install an unrelated package named devgraph.

Run the helper with the target component directory. Resolve the script relative to this file. The helper locates the checkout or the bundled assets in the portable skill. For a separately installed skill without assets, pass a devGraph checkout as the second argument.

```sh
node <skill-directory>/scripts/install.mjs <target-app>/components/devgraph [devGraph-checkout]
```

It copies DevGraph.tsx, Elements.tsx, Sprites.tsx, graph.css, PaperMono-Variable.woff2 and PaperMono-OFL.txt. It leaves matching files alone and aborts before copying if an existing file differs. Review local edits before upgrading. Keep the files together. Adapt the import below to the app's layout.

## Supply real data

Use ascending daily records with a UTC YYYY-MM-DD date and a nonnegative integer count. Fill missing dates with zero. A calendar normally receives 365 days. Never pass untrusted paths to Git. For a hosted app without a checkout, normalize the existing provider API or use a precomputed snapshot. Keep credentials and Git commands on the server.

The optional playground route in app/api/activity/route.ts reads local Git checkouts, counts commits reachable from HEAD, and returns an array of objects containing name and counts or an error flag. Check access controls before exposing repository activity. Fetching a remote alone does not update the checked-out HEAD. The component never polls by itself.

## Render and customize

```tsx
import DevGraph, { type Point } from "./components/devgraph/DevGraph"

export function WeeklyActivity({ data }: { data: Point[] }) {
  return <DevGraph data={data} style="Sun" variant="HD" theme="dark"
    allowedStyles={["Sun", "Serpent", "Calendar", "Line"]}
    visible={{ picker: true, variantPicker: true }} />
}
```

For fixed artwork use `visible={{ picker: false }}`. To keep the style menu and lock the art variant, use `visible={{ variantPicker: false }}`. Every style supports `HD` and `Pixelated`. Use the exported styles and parts arrays for available names. For client-side feedback, add `"use client"` to the parent and pass onStyleChange or onVariantChange. Plain serializable props work in a Next.js server component.

Serpent eats counts from left to right. Sun combines the row and scatters the digits. The 16 elemental styles group data into up to seven intervals. Use Line or Calendar to preserve each daily value. Omit color for the native theme palette. Set visible.motion to false for a static graph. Respect the system reduced-motion preference. Consult docs/usage.md in the checkout or the portable skill's assets/usage.md for the full API.

## Animation modes and pickers

There are five dropdowns, each independently hideable: **Category**, **Graph style**, **Art variant**, **Animation mode** and **Animation**. Set any of them to false in `visible` (`categoryPicker`, `stylePicker`, `animationModePicker`, `animationPicker`, `variantPicker`) or hide all with `visible={{ picker: false }}`.

- **Auto** — the animation follows the selected artwork style.
- **Single** — shows the Animation dropdown; pick one effect (e.g. Serpent, Sun, Koi) and it stays applied across every artwork style — any animation adapts to any style.
- **Off** — stops motion.

Control layout with `pickerLayout="compact"` (content-sized) or `"stretch"` (default, wraps and stretches). Set each dropdown's width with `pickerWidths`, e.g. `pickerWidths={{ categoryPicker: "12rem", stylePicker: 160 }}`.

**Category** narrows the artwork list: `All`, `General`, `Demon Slayer`, `Original Anime`. The exported `groups` map contains these three; categories without allowed artwork disappear.

## Color

Skip color variants — one color plus one B&W is enough. Omit `color` for each element's native palette. Use `"B&W"` (`#242629`) for monochrome; on dark backgrounds it renders as `#ededed`. Pass any hex to override.

## Examples

All animation examples are in `examples/animated/README.md` (48 animated GIFs, HD and Pixelated pairs) and `examples/showcase/README.md` (static previews). `docs/playground.md` documents example rendering and verification with Playwright.

## Verify

Run the target's type check and production build. Exercise a populated period, an all-zero period, mobile width, both variants, and reduced motion. Confirm style changes preserve counts. For a custom control panel, check that hidden controls are absent and callback state updates. In the devGraph repo, run node examples/check.mjs against the running app. Report the files changed, validation performed and data source used.

Use animationMode="Single" with animation="Serpent" to keep a chosen effect across styles. Auto follows the chart and Off stops motion. Category filters artwork only. Set visible.categoryPicker, stylePicker, variantPicker, animationModePicker and animationPicker individually. Consult the usage guide for allowed lists and picker widths.

Preserve the bundled DPPL-1.0.txt and notices. Commercial use needs a separate paid license. For public repositories include these two credit lines in the README and document significant changes and their authors.

Originally developed by Dev Borah (bitz.dev).
Official website: https://bitz.is-a.dev/

[Official license updates](https://bitz.is-a.dev/licensepublic)
