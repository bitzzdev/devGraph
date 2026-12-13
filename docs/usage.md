# Using DevGraph

[Quick start](../README.md) · [Playground setup](playground.md) · [Example gallery](../examples/README.md)

## Choose who controls the style

Pass one record per UTC day in ascending order. Use an ISO date such as `2026-12-13` and a nonnegative integer count. Include zero days to preserve spacing. Supply a new array when activity changes. The graph renders the supplied period and does not fetch or refresh data itself.

### Fixed display

Hide the picker and any optional layers you do not want. This chart keeps the numbers visible and turns off motion.

```tsx
import DevGraph, { type Point } from "./DevGraph"

export function Fixed({ data }: { data: Point[] }) {
  return <DevGraph data={data} style="Wind"
    visible={{ picker: false, motion: false, labels: false, baseline: false }} />
}
```

### Built-in picker

The dropdown works without a callback. Limit the choices and their order with `allowedStyles`. An empty list renders nothing. If the selected style is missing, the first allowed style appears.

```tsx
<DevGraph data={data} style="Insect"
  allowedStyles={["Insect", "Serpent", "Stone", "Sound"]}
  visible={{ glow: false, tooltip: false }} />
```

### React state and custom controls

Use a client component for callbacks. Changing the style prop resets the selection. The built-in picker updates immediately and calls `onStyleChange` for user selections. Hide it when your app owns the controls.

```tsx
"use client"

import { useState } from "react"
import DevGraph, { type Point, type Style } from "./DevGraph"

export function Activity({ data }: { data: Point[] }) {
  const [style, setStyle] = useState<Style>("Fire")
  const [motion, setMotion] = useState(true)
  return (
    <>
      <button onClick={() => setMotion(value => !value)}>
        {motion ? "Stop motion" : "Allow motion"}
      </button>
      <DevGraph data={data} style={style} onStyleChange={setStyle}
        allowedStyles={["Fire", "Wind", "Water"]} visible={{ motion }} />
      <p>Current style is {style}.</p>
    </>
  )
}
```

## Props

The module exports the types `Options`, `Point`, `Style`, `Visibility` and `Part`, plus the `styles` and `parts` arrays.

| Prop | Default | Usage |
| --- | --- | --- |
| data | Required | Array of date and value records |
| style | Area | Initial style, also responds to prop changes |
| allowedStyles | All styles | Ordered array of unique style names |
| onStyleChange | Unset | Receives the selected style name |
| visible | All enabled | Partial map of part names to booleans |
| hiddenIntervals | Empty array | Zero-based elemental interval indices to omit after grouping. For example, [0, 6] hides the first and seventh slots without recalculating the scale. |
| theme | light | light or dark |
| ui | Rounded | Rounded or Square |
| color | Style palette | Hex color override. The monochrome preset #242629 switches to #ededed on dark backgrounds. Omit this prop for each element's native color. |
| font | Paper Mono | Use JetBrains Mono Variable for the bundled alternative or supply a loaded CSS font family. |

## Visibility

Set any of these keys to false inside `visible`. Each option affects only the styles that use it. Hiding content is a presentation choice. The browser still receives the data.

| Key | What it controls |
| --- | --- |
| picker | Built-in style dropdown |
| plot | Entire chart below the picker |
| series | Main data marks, including elemental artwork |
| line, fill | Curve or line stroke and area shading |
| grid | Horizontal guides |
| numbers | Vertical scale, pie counts and elemental totals |
| labels | Date and weekday labels |
| legend | Pie legend |
| markers | Endpoint and hover dots on curves |
| tooltip, cursor | Hover text and vertical guide, independently |
| artwork | Element symbols |
| baseline | Line below each symbol |
| particles | Ash, wind streaks and Wave highlights |
| glow | Element drop shadow |
| empty | Message for empty or all-zero data |
| motion | All graph animations. System reduced motion always wins. |

For an artwork-only view, hide the text, baseline, hover details and picker.

```tsx
<DevGraph data={data} style="Fire" hiddenIntervals={[2]}
  visible={{ picker: false, numbers: false, labels: false,
    baseline: false, tooltip: false, particles: false }} />
```

## Reading the charts

- Area, Line, Bars, Dots and Wave plot daily values. Wave draws a smooth curve through the points.
- Calendar lays out Sunday-first weeks. The playground supplies 365 days.
- Pie groups values by weekday. Candles show the first, highest, lowest and last daily values in up to seven intervals. A hollow body indicates a decline.
- Fire, Wind, Mist, Water, Flower, Moon, Sun, Thunder, Serpent, Insect, Stone, Sound, Kitsune, Koi, Spirit and Sigil split the array into up to seven consecutive intervals. For seven days each symbol represents one day. For longer ranges, interval lengths can differ by one day. Size and glow scale with the square root of the interval total divided by the peak total. Zero intervals stay still. Animation never changes the underlying values.
