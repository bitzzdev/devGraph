"use client";
import { useEffect, useState } from "react";
import {
  Fish,
  Ghost,
  Drama,
  Orbit,
  Worm,
  Bug,
  Mountain,
  AudioLines,
  Waves,
  Flame,
  Droplets,
  CloudFog,
  Flower,
  Moon,
  Sun,
  Wind,
  Zap,
  GitBranch,
  BookOpen,
  ChartArea,
  ChartLine,
  ChartColumn,
  ChartCandlestick,
  ChartPie,
  Grid3X3,
  ChartScatter,
  CodeXml,
  Copy,
  Check,
  ChevronDown,
  GitCommitHorizontal,
  SlidersHorizontal,
  Database,
  X,
} from "lucide-react";
import DevGraph, {
  Style,
  groups,
  defaultRanges,
  fontStack,
  typefaces,
  type AnimationMode,
  type Category,
  parts,
  type Visibility,
} from "./DevGraph";
import { inks, type ElementStyle } from "./Elements";
const charts = {
  Area: ChartArea,
  Line: ChartLine,
  Bars: ChartColumn,
  Candles: ChartCandlestick,
  Pie: ChartPie,
  Calendar: Grid3X3,
  Dots: ChartScatter,
  Wave: Waves,
  Fire: Flame,
  Water: Droplets,
  Mist: CloudFog,
  Flower,
  Moon,
  Sun,
  Thunder: Zap,
  Wind,
  Kitsune: Drama,
  Koi: Fish,
  Spirit: Ghost,
  Sigil: Orbit,
  Serpent: Worm,
  Insect: Bug,
  Stone: Mountain,
  Sound: AudioLines,
};
const colors = {
  Emerald: "#059669",
  Blue: "#3478ec",
  Violet: "#8854e8",
  Pink: "#e44c92",
  Orange: "#f47c30",
  "B&W": "#242629",
};
type Repo = { name: string; counts: Record<string, number>; error?: boolean };
export default function Page() {
  const [variant, setVariant] = useState<"HD" | "Pixelated">("HD");
  const [visible, showPart] = useState<Visibility>({});
  const [category, setCategory] = useState<Category>("All");
  const [tree, setTree] = useState(false);
  const [animationMode, setAnimationMode] = useState<AnimationMode>("Auto");
  const [animation, setAnimation] = useState<Style>("Serpent");
  function choose(name: Style) {
    change(name);
    paint(inks[name as ElementStyle] ?? colors.Emerald);
  }
  const [summary, setSummary] = useState({
    metric: true,
    total: true,
    period: true,
    ranges: true,
  });
  const [theme, setTheme] = useState<"dark" | "light">("light"),
    [ui, setUi] = useState<"Rounded" | "Square">("Rounded"),
    [font, setFont] = useState<string>(typefaces[0]);
  const [repos, set] = useState<Repo[]>([]),
    [index, select] = useState(-1),
    [style, change] = useState<Style>("Area"),
    [background, setBackground] = useState(""),
    [color, paint] = useState<string>(colors.Emerald),
    [range, period] = useState(90),
    [modal, show] = useState(""),
    [copied, copy] = useState(false),
    [now, time] = useState(0),
    [failed, fail] = useState(false);
  useEffect(() => {
    async function update() {
      time(Date.now());
      try {
        const res = await fetch("/api/activity");
        if (!res.ok) throw Error();
        set(await res.json());
        fail(false);
      } catch {
        fail(true);
      }
    }
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);
  const repo = repos[index],
    count = range;
  const data = Array.from({ length: count }, (_, i) => {
    const date = new Date(now - (count - i - 1) * 86400000)
      .toISOString()
      .slice(0, 10);
    const j = i + 90 - count;
    return {
      date,
      value: repo
        ? repo.counts?.[date] || 0
        : Math.max(
            2,
            Math.round(
              15 +
                j * 0.16 +
                7 * Math.sin(j * 0.33) +
                4 * Math.sin(j * 0.82) +
                13 * Math.sin(j * 387 + 3) ** 4 +
                6 * Math.cos(j * 1.77),
            ),
          ),
    };
  });
  const total = data.reduce((a, b) => a + b.value, 0);
  const code = `import DevGraph from "./DevGraph"

<DevGraph
  data={data}
  style="${style}"
  category="${category}"
  pickerType="${tree ? "tree" : "native"}"
  animationMode="${animationMode}"
  animation="${animation}"
  variant="${variant}"
  defaultRangeDays={${range}}
  defaultColor="${color}"${background ? `\n  background="${background}"` : ""}
  theme="${theme}"
  ui="${ui}"
  font="${font}"
  visible={${JSON.stringify(visible)}}
/>`;
  return (
    <div
      className="studio"
      data-theme={theme}
      data-ui={ui}
      style={{ fontFamily: fontStack(font) }}
    >
      <header>
        <nav>
          <strong>
            <i>
              <GitBranch size={23} />
            </i>
            devGraph
          </strong>
          <span className="slash">/</span>
          <span className="crumb">Playground</span>
          <a href="/examples">Examples</a>
          <button className="docs" onClick={() => show("Documentation")}>
            <BookOpen /> Docs
          </button>
          <a
            aria-label="GitHub repository"
            href="https://github.com/bitzzdev/devGraph"
          >
            <svg viewBox="0 0 24 24" width="22">
              <path d="M12 0a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.3 1.8 1.3 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6A4.7 4.7 0 0 1 5.6 8c-.1-.3-.5-1.6.1-3.3 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 3 .1 3.3a4.7 4.7 0 0 1 1.2 3.3c0 4.7-2.8 5.7-5.5 6 .5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 0" />
            </svg>
          </a>
        </nav>
      </header>
      <main>
        <section>
          <div>
            <h1>Repository activity</h1>
            <p>Explore and customize your Git activity graph.</p>
          </div>
          <label>
            <Database />
            {repo?.name || "Sample data"}
            <ChevronDown />
            <select
              aria-label="Repository"
              value={index}
              onChange={(e) => select(+e.target.value)}
            >
              <option value={-1}>Sample data</option>
              {repos.map((r, i) => (
                <option key={i} value={i}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        </section>
        <div className="tools">
          <button
            aria-pressed={theme === "dark"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button
            aria-pressed={ui === "Square"}
            onClick={() => setUi(ui === "Square" ? "Rounded" : "Square")}
          >
            {ui === "Square" ? "Rounded" : "Square"} UI
          </button>
          <label>
            {font.replace(" Variable", "")}
            <ChevronDown />
            <select
              aria-label="Typeface"
              value={font}
              onChange={(e) => setFont(e.target.value)}
            >
              {typefaces.map((name) => (
                <option key={name} value={name}>
                  {name.replace(" Variable", "")}
                </option>
              ))}
              <option>Arial</option>
              <option>Georgia</option>
            </select>
          </label>
        </div>
        <article>
          <section>
            <div>
              <div hidden={!summary.metric} className="metric">
                <GitCommitHorizontal /> Total commits
              </div>
              <div className="number">
                {summary.total && (now ? total.toLocaleString("en-US") : "—")}{" "}
                <small hidden={!summary.period}>last {count} days</small>
              </div>
            </div>
            <div hidden={!summary.ranges} className="ranges">
              {defaultRanges.map((r) => (
                <button
                  key={r}
                  aria-pressed={count === r}
                  onClick={() => period(r)}
                >
                  {r === 365 ? "1Y" : r + "D"}
                </button>
              ))}
            </div>
          </section>
          {failed || repo?.error ? (
            <p>Git history unavailable. Check the configured repository.</p>
          ) : now ? (
            <DevGraph
              {...{
                style,
                color,
                data,
                theme,
                ui,
                font,
                visible,
                rangeDays: range,
                onRangeChange: period,
                onColorChange: paint,
                onBackgroundChange: setBackground,
                onStyleChange: choose,
                category,
                pickerType: tree ? "tree" : "native",
                animationMode,
                animation,
                onCategoryChange: setCategory,
                onAnimationChange: setAnimation,
                onAnimationModeChange: (value: string) =>
                  setAnimationMode(value as AnimationMode),
                variant,
                onVariantChange: setVariant,
              }}
            />
          ) : (
            <div className="empty">Loading activity…</div>
          )}
        </article>
        <article>
          <section>
            <h2>
              <SlidersHorizontal /> Customize
            </h2>
            <button className="dark" onClick={() => show("Component code")}>
              <CodeXml /> Get code
            </button>
          </section>
          <button
            type="button"
            aria-pressed={tree}
            onClick={() => setTree(!tree)}
          >
            {tree ? "Use dropdowns" : "Use searchable trees"}
          </button>
          <details className="dg-options">
            <summary>Visible graph parts</summary>
            <div>
              {parts.map((part) => (
                <label key={part}>
                  <input
                    type="checkbox"
                    checked={visible[part] !== false}
                    onChange={(e) =>
                      showPart({ ...visible, [part]: e.target.checked })
                    }
                  />
                  {part}
                </label>
              ))}
              <button onClick={() => showPart({})}>Reset</button>
            </div>
          </details>
          <details className="dg-options">
            <summary>Playground summary</summary>
            <div>
              {Object.entries(summary).map(([name, value]) => (
                <label key={name}>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) =>
                      setSummary({ ...summary, [name]: e.target.checked })
                    }
                  />
                  {name}
                </label>
              ))}
            </div>
          </details>
          <h3>Graph style</h3>
          {Object.entries(groups).map(
            ([group, names]) =>
              (category === "All" || category === group) && (
                <div key={group}>
                  <h4>{group}</h4>
                  <div className="tiles">
                    {names.map((name) => {
                      const Icon = charts[name];
                      return (
                        <button
                          key={name}
                          onClick={() => choose(name as Style)}
                          aria-pressed={style === name}
                        >
                          <Icon />
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ),
          )}
          <div className="palette">
            <h3>Color</h3>
            {Object.entries(colors).map(([name, c]) => (
              <button
                key={c}
                aria-label={name}
                title={name}
                style={{ background: c }}
                onClick={() => paint(c)}
              >
                {color === c && <Check />}
              </button>
            ))}
            <label className="hex">
              <input
                type="color"
                value={color}
                onChange={(e) => paint(e.target.value)}
              />
              {color.toUpperCase()}
            </label>
          </div>
        </article>
      </main>
      {modal && (
        <dialog open>
          <section>
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => show("")}>
              <X />
            </button>
          </section>
          {modal === "Documentation" && (
            <p>
              Set GRAPH_REPOS to a JSON array of local Git checkout paths in
              .env.local and restart Next.js. Select a repository above the
              graph. History refreshes every minute. Pie groups commits by
              weekday. Candles show opening, high, low and closing daily counts
              across seven intervals. Calendar follows the selected date range.
              Element size and glow reflect totals for each of seven intervals.
            </p>
          )}
          <p>
            Copy the graph files and fonts listed in README into your app. Pass{" "}
            365 daily records in ascending order, including days with no
            commits, to enable every range.
          </p>
          <pre>{code}</pre>
          <button
            className="dark"
            onClick={async () => {
              await navigator.clipboard.writeText(code);
              copy(true);
              setTimeout(() => copy(false), 1500);
            }}
          >
            <Copy />
            {copied ? "Copied" : "Copy code"}
          </button>
        </dialog>
      )}
    </div>
  );
}
