# devGraph

Plot daily Git activity in React with 24 chart styles. Use the built-in dropdown to switch styles without reloading, or hide it for a fixed chart.

[Usage and props](docs/usage.md) · [Run the playground](docs/playground.md) · [Animation gallery and rendering guide](examples/README.md)

The [live gallery](http://localhost:3000/examples) shows the searchable trees above synchronized color and monochrome charts in the square dark interface.

![Fire consumes and restores the counts for seven days of public contributions](examples/gallery/Fire-Fire-HD.gif)

## AI integration skill

The [devgraph skill](.agents/skills/devgraph/SKILL.md) gives coding agents an installation helper, the data contract and verification steps. In a checkout, ask your agent to use `$devgraph` to add a chart. For another project, copy the skill folder into its `.agents/skills` directory and tell the agent where your devGraph checkout lives. The standalone skill archive also includes the source files.

Example request: “Use $devgraph to add a pixelated contribution calendar to my React portfolio. Use the existing counts API, hide the dropdowns and respect reduced motion.”

## Add a graph to your app

Install the font dependency in your React or Next.js project.

```sh
npm install @fontsource-variable/jetbrains-mono lucide-react
```

Copy [TreeSelect.tsx](app/TreeSelect.tsx), [registry.ts](app/registry.ts), [DevGraph.tsx](app/DevGraph.tsx), [Elements.tsx](app/Elements.tsx), [Sprites.tsx](app/Sprites.tsx), [graph.css](app/graph.css), [PaperMono-Variable.woff2](app/PaperMono-Variable.woff2) and [its license](app/PaperMono-OFL.txt) into the same folder. Put this example beside them.

```tsx
import DevGraph from "./DevGraph"

export default function Activity() {
  return (
    <DevGraph
      data={[
        { date: "2026-12-07", value: 20 },
        { date: "2026-12-08", value: 69 },
        { date: "2026-12-09", value: 0 },
        { date: "2026-12-10", value: 1 },
        { date: "2026-12-11", value: 2 },
        { date: "2026-12-12", value: 23 },
        { date: "2026-12-13", value: 1 }
      ]}
      style="Serpent"
      variant="Pixelated"
      allowedStyles={["Fire", "Wind", "Serpent", "Insect", "Stone", "Sound"]}
      theme="dark"
      ui="Square"
    />
  )
}
```

The component works with supplied records. No Git server or access token is needed in the browser. To read local checkouts from GitHub, GitLab, GitBucket, Bitbucket or another Git provider, see [repository setup](docs/playground.md).

## Date range

Use the **Date range** tree or the playground buttons to show the last 7, 30, 90 or 365 days. Supply a year of activity and set `defaultRangeDays={30}` to start with the last month. [Configure date ranges](docs/usage.md#date-range).

## Color and type

JetBrains Mono is the default across the chart and controls. Choose [Paper Mono](https://paper.design/mono) under **Typeface** or set `font="Paper Mono"`. Set `defaultColor="#57adff"` to choose the initial color. The [Color tree and hex input](docs/usage.md#color-and-type) update the chart and control highlights together.

## HD and Pixelated

All 24 charts have an **Art variant** menu. Choose HD for smooth vector art or Pixelated for stepped lines, segmented bars, block shading and 16-by-16 sprites. Changing variants preserves the selected style, date range and counts. Use `visible={{ variantPicker: false }}` to fix the art direction while keeping the style picker.

### Serpent · Pixelated

![Serpent with tree controls](examples/gallery/Serpent-Serpent-Pixelated.gif)

### Sun · HD

![Sun with tree controls](examples/gallery/Sun-Sun-HD.gif)

[Compare all 24 pairs](examples/README.md) or [read how each theme moves](docs/usage.md#elemental-animations). Set `visible={{ motion: false }}` for a still chart.

The live component respects reduced motion. GIFs loop independently. Use the [local gallery](http://localhost:3000/examples) to compare all 2,304 chart, effect, variant and palette combinations.

## Contributing

Start changes on a branch from dev. Include a small data example and run the [build and browser checks](docs/playground.md#verification) before opening a pull request.

## Mix charts and animations

Choose a **Category** to narrow the chart list. **Auto** follows the chart, **Single** opens an independent animation menu, and **Off** pauses motion. For example, select General → Calendar and pair it with Serpent from Demon Slayer. [Customize or hide each control](docs/usage.md#mixing-artwork-and-motion).

## License

Originally developed by Dev Borah (bitzzdev).
Official website: https://bitz.is-a.dev/

This release uses the [Dev Personal Public License 1.0](LICENSE), effective December 13, 2026. [Official license updates](https://bitz.is-a.dev/licensepublic).

Commercial use requires a separate paid license. For public distribution, include the license, preserve notices, credit the original project and document significant modifications and their authors. Public repositories must include the credit above in their README or equivalent. Third-party fonts retain their own licenses.
