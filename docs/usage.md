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

The dropdown works without a callback. Limit the choices with `allowedStyles`. An empty list renders nothing. If the selected style is missing, the first allowed style appears.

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

The module exports the types `Variant`, `Options`, `Point`, `Style`, `Visibility` and `Part`, plus the `styles` and `parts` arrays.

| Prop | Default | Usage |
| --- | --- | --- |
| data | Required | Array of date and value records |
| style | Area | Initial style, also responds to prop changes |
| variant | HD | HD or Pixelated for all 24 styles. The selection persists when switching charts. |
| onVariantChange | Unset | Receives the selected variant from the art dropdown. |
| allowedStyles | All styles | Ordered array of unique style names |
| onStyleChange | Unset | Receives the selected style name |
| visible | All enabled | Partial map of part names to booleans |
| hiddenIntervals | Empty array | Zero-based elemental interval indices to omit after grouping. For example, [0, 6] hides the first and seventh slots without recalculating the scale. |
| theme | auto | Follow the site or set `light` or `dark` explicitly. |
| background | Theme surface | Any CSS color, including `#161518`, `transparent` or `var(--bg)`. |
| onBackgroundChange | Optional | Receives the selected background or the original prop on Reset. |
| ui | Rounded | Rounded or Square |
| color | Style palette | Hex color override for the plot, tree selection, branch highlights and search focus. The monochrome preset #242629 switches to #ededed on dark backgrounds. Omit this prop for each element's native color. |
| defaultColor | Style palette | Initial color when color is omitted. Accepts three or six hex digits. |
| colorPresets | Seven swatches | Map preset names to hex codes. |
| onColorChange | Unset | Receives the selected six-digit hex code. |
| font | JetBrains Mono Variable | Use "Paper Mono" for the second bundled typeface or pass a loaded CSS font family. |

## Date range

```tsx
<DevGraph data={dailyCounts} defaultRangeDays={30}
  allowedRanges={[7, 30, 90, 365]} pickerType="tree" />
```

The Date range tree shows the last 7, 30, 90 or 365 days ending on the latest supplied UTC date. Supply a full year of daily records to enable every choice. By default the component shows the full supplied period. It also keeps the current period in the list. For externally loaded data, pass `rangeDays` and update the records in `onRangeChange(days)`. With a callback, larger periods remain selectable even when the current data covers fewer days.

## Color and type

```tsx
<DevGraph data={data}
  defaultColor="#57adff"
  colorPresets={{ Sky: "#57adff", Apricot: "#ffa461", "B&W": "#242629" }}
  font="Paper Mono"
  pickerType="tree"
/>
```

Omit `font` for JetBrains Mono. The selected typeface applies to the chart, labels, tree items and form controls. The pixelated artwork uses sprite digits. [Paper Mono](https://paper.design/mono) is bundled locally under the [SIL Open Font License](../app/PaperMono-OFL.txt).

Select a swatch or type a custom hex code with or without #. Six digits apply immediately. Press Enter or leave the field to expand a three-digit code. Escape cancels an incomplete edit. Invalid entries leave the previous color active. To keep a fixed color, set `color` and `visible={{ colorPicker: false, hexInput: false }}`.

## Visibility

Set any of these keys to false inside `visible`. Each option affects only the styles that use it. Hiding content is a presentation choice. The browser still receives the data.

| Key | What it controls |
| --- | --- |
| picker | Show or hide all dropdowns |
| rangePicker | Show the Date range tree or dropdown |
| backgroundPicker | Show the background presets, reset and custom hex field independently of plot color. |
| colorPicker | Show the preset tree or dropdown |
| hexInput | Show the custom color field |
| categoryPicker | Filter artwork by category |
| stylePicker | Select artwork |
| animationModePicker | Select Auto, Single or Off |
| animationPicker | Select the effect in Single mode |
| variantPicker | Show the art dropdown when the picker is enabled |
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
- Calendar lays out Sunday-first weeks. The playground follows the selected date range.
- Pie groups values by weekday. Candles show the first, highest, lowest and last daily values in up to seven intervals. A hollow body indicates a decline.
- Fire, Wind, Mist, Water, Flower, Moon, Sun, Thunder, Serpent, Insect, Stone, Sound, Kitsune, Koi, Spirit and Sigil split the array into up to seven consecutive intervals. For seven days each symbol represents one day. For longer ranges, interval lengths can differ by one day. Size and HD glow scale with the square root of the interval total divided by the peak total. A zero count gets no symbol. Serpent still visits that position. Animation never changes the underlying values.

## Standard chart animations

Line, Area and Wave trace the curve. Bars and Candles light up in chronological order, Pie highlights one weekday at a time, and Dots and Calendar pulse across the data. HD uses continuous edges. Pixelated draws stair steps, patterned fills, segmented columns, square dots, a tiled pie and beveled calendar cells. The pixel grid approximates visual positions. The underlying counts and hover values stay exact.

## Elemental animations

```tsx
<DevGraph data={data} style="Sun" variant="HD"
  allowedStyles={["Sun", "Serpent", "Koi", "Sigil"]}
  visible={{ variantPicker: true, motion: true }} />
```

Set `variant="Pixelated"` for sprites and block digits. In a client component, pass `onVariantChange={setVariant}` to keep surrounding UI in sync. A new variant prop overrides the previous choice. The graph keeps the same counts in both modes. Set `visible={{ motion: false }}` for a static display.

| Style | Interaction with the counts |
| --- | --- |
| Serpent | A segmented snake eats the lines and counts from left to right. The row refills after the tail passes. |
| Sun | Active symbols and counts merge into a single star. The core contracts, releases a ring of light and scatters the digits before they settle back into place. |
| Fire | The baseline burns away and digits rise as ash before regenerating. |
| Wind | Gusts sweep numbers sideways and return them from the opposite edge. |
| Water | Numbers sink beneath the line and bob back up with bubbles. |
| Mist | The totals drift apart and blur into fog. |
| Flower | Each digit shrinks to a bud and opens among petals. |
| Moon | An eclipse wipes the totals away and reveals them again. |
| Thunder | Lightning splits each number into offset afterimages. |
| Insect | Digits flutter upwards with the wings. |
| Stone | Falling rocks flatten the numbers, which spring back through the debris. |
| Sound | The digits stretch in alternating beats like an equalizer. |
| Kitsune | Mirrored copies surround the flipping digits. |
| Koi | The totals arc into the air and splash back down. |
| Spirit | The digits float away and reappear from below. |
| Sigil | The numbers spin into a shrinking portal and unwind. |

[See HD and Pixelated GIFs side by side](../examples/README.md).

## Mixing artwork and motion

```tsx
<DevGraph
  data={data}
  category="General"
  style="Calendar"
  variant="Pixelated"
  animationMode="Single"
  animation="Serpent"
  allowedStyles={["Calendar", "Line", "Fire"]}
  allowedAnimations={["Serpent", "Sun", "Koi"]}
  allowedAnimationModes={["Single", "Off"]}
  allowedVariants={["HD", "Pixelated"]}
  pickerLayout="stretch"
  pickerWidths={{ categoryPicker: "12rem", stylePicker: 160 }}
  visible={{ variantPicker: false }}
/>
```

Category defaults to All. The exported `groups` map contains General, Demon Slayer and Original Anime. Categories without allowed artwork disappear. Changing categories picks the first available style if the current style falls outside the group. The animation menu stays independent of category. Auto follows the artwork. Single remembers one effect across style changes. Off, `visible.motion=false` and system reduced motion suppress animation.

Use `pickerType="tree"` (component default) for searchable category, chart and animation trees or `pickerType="native"` for dropdowns (playground default). The tree shows four rows at a time. Scroll or search to find an item, then click it or use the arrow keys and Enter. Curved branches highlight the active item. Each control can collapse independently. Set `pickerLabels={{ animationPicker: "Effect" }}` to change a label. Auto and StyleSpecific both use the registered default animation.

The seven dropdowns wrap and stretch by default. Set `pickerLayout="compact"` for content sizing. Optional `pickerWidths` values set each flex basis in pixels or CSS lengths. Each picker accepts its own visibility flag. Use `visible={{ picker: false }}` for a fixed chart. Set `onCategoryChange`, `onAnimationModeChange`, `onAnimationChange`, `onStyleChange` and `onVariantChange` in a client component to receive user selections. Changing a corresponding prop resets its local selection.

Include [LICENSE](../LICENSE) when redistributing. See [official DPPL updates](https://bitz.is-a.dev/licensepublic).

## Matching a host website

```tsx
<DevGraph data={data} theme="auto" background="var(--bg)" />
```

Auto watches the document root and body for `data-theme="dark"`, `data-theme="light"`, or the classes `dark` and `light`. It then checks the root CSS color scheme and finally the system preference. Changes apply without reloading. Omit `background` for theme-specific defaults. For a fixed surface use `background="#161518"` and `visible={{ backgroundPicker: false }}`. Select a contrasting text theme for a fixed color.
