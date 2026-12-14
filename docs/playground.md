# Playground and verification

Use Node.js 24, npm and Git. From the repository root run the following commands.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The Date range control and the 7D, 30D, 90D and 1Y buttons update the same period for every style, including Calendar. Choose a repository instead of Sample data to see live counts. Filter by Category and select a chart from the dropdown or grouped tiles. Set Animation mode to Single to pair any chart with an animation from any category. Auto follows the chart and Off disables movement. For any style choose HD or Pixelated in **Art variant**. Open **Visible graph parts** to toggle layers. **Reset** restores all layers, including a hidden picker. **Get code** copies a component example that expects a data array. **Playground summary** controls the demo heading, total, period and range buttons separately. These controls are outside the reusable component.

## Repository setup

The default source is the current checkout. Set a JSON array of checkout paths in .env.local and restart Next.js to use other sources.

```dotenv
GRAPH_REPOS='["/srv/git/frontend","/srv/git/backend"]'
```

Use full clones and keep their checked-out branches current. Fetch alone does not move HEAD. History includes merges reachable from HEAD and uses UTC committer dates. The playground polls once a minute. Remote authentication and synchronization stay outside the app.

## Activity endpoint

GET /api/activity takes no parameters. The Node server reads the last 367 days from each checkout. It returns HTTP 200 with an array like the following. Missing dates count as zero. A failed checkout returns its name and an error flag.

```json
[{"name":"frontend","counts":{"2026-12-13":12}},{"name":"backend","error":true}]
```

This endpoint has no built-in authentication, rate limit or pagination. Anyone with access can see checkout names and counts. Restrict access before connecting private repositories. If data is missing, check the JSON syntax, file permissions and Git availability on the server. For static sites pass records directly to the component.

## Verification

```sh
npm run build
npx tsc --noEmit
npm start
```

In another terminal install Chromium and run the browser checks.

```sh
npx playwright install chromium
node examples/check.mjs
```

Set BASE_URL to target a different server and CHROMIUM_PATH to use an installed Chromium binary. See the [capture guide](../examples/README.md) for the live gallery and GIF commands.
