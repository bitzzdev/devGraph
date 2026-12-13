# devGraph

Plot daily Git activity in React with 24 chart styles. Use the built-in dropdown to switch styles without reloading, or hide it for a fixed chart.

[Usage and props](docs/usage.md) · [Run the playground](docs/playground.md) · [33 animated examples](examples/animated/README.md) · [Static previews](examples/showcase/README.md)

![Fire consumes and restores the counts for seven days of public contributions](examples/animated/Fire.gif)

## Add a graph to your app

Install the font dependency in your React or Next.js project.

```sh
npm install @fontsource-variable/jetbrains-mono
```

Copy [DevGraph.tsx](app/DevGraph.tsx), [Elements.tsx](app/Elements.tsx), [Sprites.tsx](app/Sprites.tsx), [graph.css](app/graph.css), [PaperMono-Variable.woff2](app/PaperMono-Variable.woff2) and [its license](app/PaperMono-OFL.txt) into the same folder. Put this example beside them.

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

## HD and Pixelated

Select an elemental style and use **Art variant** to switch between shaded vector art and 16-by-16 sprites with bitmap digits. Changing variants preserves the selected style, date range and counts. Use `visible={{ variantPicker: false }}` to fix the art direction while keeping the style picker.

| Serpent in Pixelated | Sun in HD |
| --- | --- |
| ![Snake eating the counts in sequence](examples/animated/pixelated/Serpent.gif) | ![Sun pulls in digits and launches them outward](examples/animated/Sun.gif) |

[Compare all 16 pairs](examples/animated/README.md) or [read how each theme moves](docs/usage.md#elemental-animations). Wave has its own curve animation and no art variants.

The live component respects reduced motion. GIFs loop independently. [View still images](examples/showcase/README.md) for a motion-free gallery.

## Contributing

Start changes on a branch from dev. Include a small data example and run the [build and browser checks](docs/playground.md#verification) before opening a pull request.
