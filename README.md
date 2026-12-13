# devGraph

[Browse all 150 Playwright screenshots for @bitzzzdev](examples/README.md)

![GitHub contributions for @bitzzzdev](examples/area/30d-emerald.png)

Run npm ci and npm run dev with Node 24 and Git. Open http://localhost:3000.

Copy app/DevGraph.tsx and app/graph.css together. Pass daily UTC records in ascending order, including zero days.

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
