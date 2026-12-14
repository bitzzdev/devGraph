---
name: devgraph
description: Integrate, customize, or troubleshoot devGraph in React and Next.js. Use when asked to add devGraph, connect a repository activity chart to Git data, build a contribution calendar, or configure HD and Pixelated graphs with animated counts, style controls, and reduced motion.
---

# Implement devGraph

## Find the integration point

Inspect the target project's package manager, routes, existing chart components, and data source. Reuse an existing devGraph installation when present. Identify whether the user needs the reusable chart, a custom control panel, or the full playground. Use the chart alone for a dashboard or portfolio.

## Install the component

Use the package manager already used by the target app to add `@fontsource-variable/jetbrains-mono` and `lucide-react`. This component is distributed as source. Do not install an unrelated package named devgraph.

Run the helper with the target component directory. Resolve the script relative to this file. The helper locates the checkout or the bundled assets in the portable skill. For a separately installed skill without assets, pass a devGraph checkout as the second argument.

```sh
node <skill-directory>/scripts/install.mjs <target-app>/components/devgraph [devGraph-checkout]
```

It copies registry.ts, TreeSelect.tsx, DPPL-1.0.txt, DevGraph.tsx, Elements.tsx, Sprites.tsx, graph.css, PaperMono-Variable.woff2 and PaperMono-OFL.txt. It leaves matching files alone and aborts before copying if an existing file differs. Review local edits before upgrading. Keep the files together. Adapt the import below to the app's layout.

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

## Animation modes and tree selectors

The configuration UI supports searchable, collapsible trees and native dropdowns. There are seven controls, each independently hideable, collapsible, configurable, and stretchable:

- **Date range** — supply a year of daily counts and use defaultRangeDays for the initial period. The allowedRanges presets default to 7, 30, 90 and 365 days. Use rangeDays and onRangeChange to synchronize an external selector.
- **Color** — pass defaultColor for the starting hex value, colorPresets for named swatches and onColorChange for updates. JetBrains Mono is the default typeface. Set font="Paper Mono" for the bundled alternative.
- **Category** — narrows artwork: `All`, `General`, `Demon Slayer`, `Original Anime`
- **Graph style** — tree of `General/` and `Anime/<name>/` groups, alphabetical
- **Art variant** — `HD` or `Pixelated`
- **Animation mode** — `Style-specific` (default), `Single`, or `Off`
- **Animation** — only shown in `Single` mode; pick one effect applied to all styles

Set any control to false in `visible` (`rangePicker`, `colorPicker`, `hexInput`, `categoryPicker`, `stylePicker`, `animationModePicker`, `animationPicker`, `variantPicker`) or hide all with `visible={{ picker: false }}`. Hidden controls preserve their values. Wrap controls with `pickerLayout="compact"` or `"stretch"`; set per-control width with `pickerWidths`.

### Two animation modes

- **Style-specific** (default, maps to `Auto`) — each visual style uses its own default animation, defined in the registry.
- **Single** — all selected visual styles share one animation. Exposes an animation tree selector to choose which style's animation to use.
- **Off** — stops motion.

Animation logic is decoupled from visual rendering: `data-effect` drives the animation, `data-style` drives the visual. Any animation can be applied to any visual style without restrictions.

## Modular registry

`app/registry.ts` exports `registerStyle`, `registerAnimation`, `registerCategory`, `buildStyleTree`, `buildAnimationTree`, `defaultAnimationForStyle`, and `effectForAnimation`. Future style, category, or animation additions register once and automatically appear in the tree-selector UI.

Register a style:
```ts
registerStyle({ id: "Fire", label: "Fire", category: "Anime/Demon Slayer", defaultAnimation: "fire-burn", elemental: true });
```

Register an animation:
```ts
registerAnimation({ id: "fire-burn", label: "Fire · Burn", effect: "Fire" });
```

## Color

Skip color variants — one color plus one B&W is enough. Omit `color` for each element's native palette. Use `"B&W"` (`#242629`) for monochrome; on dark backgrounds it renders as `#ededed`. Pass any hex to override.

## Examples

See `examples/README.md` for rendering. The /examples route compares all effects. Use pickerType="native" for dropdowns or "tree" for searchable trees.

## Verify

Run the target's type check and production build. Exercise a populated period, an all-zero period, mobile width, both variants, and reduced motion. Confirm style changes preserve counts. For a custom control panel, check that hidden controls are absent and callback state updates. In the devGraph repo, run node examples/check.mjs against the running app. Report the files changed, validation performed and data source used.

Preserve the bundled DPPL-1.0.txt and notices. Commercial use needs a separate paid license. For public repositories include these two credit lines in the README and document significant changes and their authors.

Originally developed by Dev Borah (bitz.dev).
Official website: https://bitz.is-a.dev/

[Official license updates](https://bitz.is-a.dev/licensepublic)
