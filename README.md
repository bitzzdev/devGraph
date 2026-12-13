# devGraph

[Browse Playwright screenshots for @bitzzzdev](examples/README.md)

![GitHub contributions for @bitzzzdev](examples/area/30d-emerald.png)

Run npm ci and npm run dev with Node 24 and Git. Open http://localhost:3000.

Install @fontsource-variable/jetbrains-mono and copy app/{DevGraph.tsx,Elements.tsx,graph.css,PaperMono-Variable.woff2,PaperMono-OFL.txt} together. Pass daily UTC records in ascending order, including zero days.

```tsx
import DevGraph from "./DevGraph"

const data = [
  { date: "2026-12-11", value: 4 },
  { date: "2026-12-12", value: 0 },
  { date: "2026-12-13", value: 8 }
]
export default function Activity() {
  return <DevGraph data={data} style="Line" color="#242629" />
}
```

Use fixed props or React state for instant updates. Area, Line, Bars and Dots show daily counts. Pie groups by weekday. Candles show first, high, low and last daily counts over up to seven intervals. Hollow bodies indicate declines. Calendar uses Sunday-first weeks. Choose black or gray for monochrome.

## Connect repositories

Select a checkout instead of sample data in the dropdown. The default is the current directory. To add sources set this in .env.local and restart Next.js.

```
GRAPH_REPOS='["/srv/git/frontend","/srv/git/backend"]'
```

The Node server reads Git history reachable from HEAD by UTC committer date including merges. Use full clones from GitHub, GitLab, GitBucket, Bitbucket or any Git server. This keeps credentials outside the component. Sync checkouts separately. Fetch alone does not advance a checked-out branch. The playground polls every minute.

The endpoint exposes checkout names and daily counts to anyone with access to the app. Only configure activity suitable for that audience. For static hosting pass data directly.

## Wave and elements

[Watch all 13 animated graphs](examples/animated/README.md) · [Static previews](examples/showcase/README.md)

![Koi chart showing seven days of contributions](examples/animated/Koi.gif)

Wave draws a smooth curve through the daily counts. Kitsune, Koi, Spirit, Sigil, Fire, Water, Mist, Flower, Moon, Sun, Thunder and Wind divide the period into up to seven consecutive intervals. Each interval displays its total. Size and glow scale with the square root of its share of the peak interval. Zero leaves the slot empty. System reduced-motion settings stop animation in the component. GIF previews loop independently.

```tsx
<DevGraph data={data} style="Water" theme="dark" ui="Square" font="JetBrains Mono Variable" />
```

The defaults are light, Rounded and Paper Mono. The font prop accepts any loaded CSS family. Paper Mono ships under the SIL Open Font License in app/PaperMono-OFL.txt. JetBrains Mono loads locally through Fontsource. Each element has a default color that can be overridden with the color prop.

With the app running and Playwright Chromium installed, run `node examples/check.mjs` for responsive layout and motion checks.
