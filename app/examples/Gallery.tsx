"use client";
import DevGraph, { groups, styles, type Style } from "../DevGraph";
import snapshot from "../../examples/bitzzzdev.json";
import "./gallery.css";

const points = Object.entries(snapshot)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([date, value]) => ({ date, value }));
const hasStyle = (value: string): value is Style =>
  styles.some((name) => name === value);
const options = Object.entries(groups).map(([group, list]) => (
  <optgroup label={group} key={group}>
    {list.map((name) => (
      <option key={name}>{name}</option>
    ))}
  </optgroup>
));

export default function Gallery({
  chart,
  effect,
  variant,
}: {
  chart: string;
  effect: string;
  variant: string;
}) {
  const art = hasStyle(chart) ? chart : "Fire";
  const mode = variant === "Pixelated" ? variant : "HD";
  const selected = hasStyle(effect) ? effect : "All";
  const data = points.slice(art === "Calendar" ? -365 : -30);
  function url(change: Record<string, string>) {
    return (
      "?" +
      new URLSearchParams({
        chart: art,
        variant: mode,
        effect: selected,
        ...change,
      })
    );
  }
  return (
    <div className="gallery">
      <a href="/">← devGraph playground</a>
      <h1>Animation gallery</h1>
      <p>
        Compare all 24 effects on one chart. Each pair uses the same{" "}
        {data.length} days of @bitzzzdev’s public contributions through{" "}
        {data.at(-1)?.date}.
      </p>
      <div className="gallery-tools">
        {[
          ["chart", "Chart", art],
          ["variant", "Art variant", mode],
          ["effect", "Animation", selected],
        ].map(([key, label, value]) => (
          <div key={key}>
            {label}
            <select
              aria-label={label}
              value={value}
              onChange={(e) =>
                (location.search = url({ [key]: e.target.value }))
              }
            >
              {key === "effect" && <option>All</option>}
              {key === "variant" ? (
                <>
                  <option>HD</option>
                  <option>Pixelated</option>
                </>
              ) : (
                options
              )}
            </select>
          </div>
        ))}
      </div>
      {Object.entries(groups).map(([group, list]) => {
        const effects = list.filter(
          (name) => selected === "All" || name === selected,
        );
        return (
          effects.length > 0 && (
            <div key={group}>
              <h2>{group}</h2>
              {effects.map((animation) => (
                <div className="gallery-pair" key={animation}>
                  {(["Color", "BW"] as const).map((palette) => (
                    <figure
                      key={palette}
                      data-palette={palette}
                      data-animation={animation}
                    >
                      <figcaption>
                        <a href={url({ effect: animation })}>
                          {art} × {animation}
                        </a>
                        <small>
                          {mode} · {palette === "BW" ? "B&W" : "Color"}
                        </small>
                      </figcaption>
                      <DevGraph
                        data={data}
                        style={art}
                        animationMode="Single"
                        animation={animation}
                        variant={mode}
                        color={palette === "BW" ? "#181818" : "#096bce"}
                        visible={{ picker: false }}
                      />
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          )
        );
      })}
    </div>
  );
}
