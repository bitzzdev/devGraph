"use client";
import { useState } from "react";
import DevGraph, {
  groups,
  defaultRanges,
  typefaces,
  fontStack,
  normalizeHex,
  styles,
  type Style,
} from "../DevGraph";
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
  initialDays,
  initialFont,
  initialColor,
  chart,
  effect,
  variant,
}: {
  initialDays: number;
  initialFont: string;
  initialColor: string;
  chart: string;
  effect: string;
  variant: string;
}) {
  const [font, setFont] = useState<string>(
    initialFont === typefaces[1] ? typefaces[1] : typefaces[0],
  );
  const [chartColor, setColor] = useState(
    normalizeHex(initialColor) ?? "#57adff",
  );
  const [art, changeArt] = useState<Style>(hasStyle(chart) ? chart : "Fire");
  const [mode, changeMode] = useState<"HD" | "Pixelated">(
    variant === "Pixelated" ? variant : "HD",
  );
  const [choice, changeEffect] = useState<Style>(
    hasStyle(effect) ? effect : art,
  );
  const [motion, changeMotion] = useState("Single");
  const selected =
    effect === "All" ? "All" : motion === "Single" ? choice : art;
  function sync(change: Record<string, string>) {
    history.replaceState(null, "", url(change));
  }
  const [days, setDays] = useState<number>(
    defaultRanges.find((d) => d === initialDays) ??
      (art === "Calendar" ? 365 : 30),
  );
  const data = points.slice(-days);
  function url(change: Record<string, string>) {
    return (
      "?" +
      new URLSearchParams({
        font,
        days: String(days),
        color: chartColor,
        chart: art,
        variant: mode,
        effect: selected,
        ...change,
      })
    );
  }
  return (
    <div className="gallery" style={{ fontFamily: fontStack(font) }}>
      <select
        className="gallery-font"
        aria-label="Typeface"
        value={font}
        onChange={(e) => {
          setFont(e.target.value);
          sync({ font: e.target.value });
        }}
      >
        {typefaces.map((name) => (
          <option key={name} value={name}>
            {name.replace(" Variable", "")}
          </option>
        ))}
      </select>
      <a href="/">← devGraph playground</a>
      <h1>Animation gallery</h1>
      <p>
        Compare all 24 effects on one chart. Each pair uses the same{" "}
        {data.length} days of @bitzzzdev’s public contributions through{" "}
        {data.at(-1)?.date}.
      </p>
      {selected === "All" ? (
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
      ) : (
        <a className="compare" href={url({ effect: "All" })}>
          Compare all animations →
        </a>
      )}
      <div className="gallery-frame">
        {selected !== "All" && (
          <div className="gallery-panel">
            <DevGraph
              font={font}
              data={data}
              style={art}
              animationMode={
                motion === "Single"
                  ? "Single"
                  : motion === "Off"
                    ? "Off"
                    : "Auto"
              }
              animation={choice}
              variant={mode}
              theme="dark"
              ui="Square"
              pickerType="tree"
              rangeDays={days}
              onRangeChange={(value) => {
                setDays(value);
                sync({ days: String(value) });
              }}
              defaultColor={chartColor}
              onColorChange={(v) => {
                setColor(v);
                sync({ color: v });
              }}
              visible={{ plot: false }}
              pickerWidths={{
                categoryPicker: "16%",
                stylePicker: "22%",
                variantPicker: "13%",
                animationModePicker: "18%",
                animationPicker: "25%",
              }}
              onStyleChange={(v) => {
                changeArt(v);
                sync({
                  chart: v,
                  ...(motion === "Single" ? {} : { effect: v }),
                });
              }}
              onVariantChange={(v) => {
                changeMode(v);
                sync({ variant: v });
              }}
              onAnimationModeChange={(v) => {
                changeMotion(v);
                sync({ effect: v === "Single" ? choice : art });
              }}
              onAnimationChange={(v) => {
                changeEffect(v);
                sync({ effect: v });
              }}
            />
          </div>
        )}
        {Object.entries(groups).map(([group, list]) => {
          const effects = list.filter(
            (name) => selected === "All" || name === selected,
          );
          return (
            effects.length > 0 && (
              <div key={group}>
                {selected === "All" && <h2>{group}</h2>}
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
                          font={font}
                          data={data}
                          style={art}
                          animationMode="Single"
                          animation={animation}
                          variant={mode}
                          theme="dark"
                          ui="Square"
                          color={palette === "BW" ? "#eeeeef" : chartColor}
                          visible={{ picker: false, motion: motion !== "Off" }}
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
    </div>
  );
}
