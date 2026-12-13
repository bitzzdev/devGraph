"use client";
import "@fontsource-variable/jetbrains-mono";
import "./graph.css";
import { pixelTrace, pixelPie } from "./Sprites";
import Elements, { inks, type ElementStyle } from "./Elements";
import { useId, useState } from "react";
export type Point = { date: string; value: number };
export const styles = [
  "Area",
  "Line",
  "Bars",
  "Candles",
  "Pie",
  "Calendar",
  "Dots",
  "Wave",
  ...(Object.keys(inks) as ElementStyle[]),
] as const;
export type Style = (typeof styles)[number];
export const parts = [
  "picker",
  "variantPicker",
  "plot",
  "grid",
  "line",
  "fill",
  "series",
  "numbers",
  "labels",
  "legend",
  "markers",
  "tooltip",
  "cursor",
  "artwork",
  "baseline",
  "particles",
  "glow",
  "empty",
  "motion",
] as const;
export type Part = (typeof parts)[number];
export type Visibility = Partial<Record<Part, boolean>>;
export type Variant = "HD" | "Pixelated";
export type Options = {
  variant?: Variant;
  onVariantChange?: (variant: Variant) => void;
  data: Point[];
  style?: Style;
  allowedStyles?: readonly Style[];
  onStyleChange?: (style: Style) => void;
  visible?: Visibility;
  hiddenIntervals?: readonly number[];
  color?: string;
  theme?: "light" | "dark";
  ui?: "Rounded" | "Square";
  font?: string;
};
const fmt = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export default function DevGraph({
  theme = "light",
  ui = "Rounded",
  font = "Paper Mono",
  style = "Area",
  onStyleChange,
  allowedStyles = styles,
  variant = "HD",
  onVariantChange,
  visible = {},
  ...props
}: Options) {
  const [mode, setMode] = useState(variant);
  const [lastMode, setLastMode] = useState(variant);
  if (lastMode !== variant) {
    setLastMode(variant);
    setMode(variant);
  }
  const [selection, setSelection] = useState(style);
  const [previous, setPrevious] = useState(style);
  if (previous !== style) {
    setPrevious(style);
    setSelection(style);
  }
  const current = allowedStyles.includes(selection)
    ? selection
    : allowedStyles[0];
  if (!current) return null;
  const ink = props.color ?? inks[current as ElementStyle] ?? "#059669";
  return (
    <div
      className="devgraph"
      data-theme={theme}
      data-motion={visible.motion !== false}
      data-style={current}
      data-variant={mode}
      data-ui={ui}
      style={{ fontFamily: font + ",monospace" }}
    >
      <div className="dg-selects">
        {visible.picker !== false && visible.variantPicker !== false && (
          <select
            aria-label="Art variant"
            className="dg-picker"
            value={mode}
            onChange={(e) => {
              const value = e.target.value as Variant;
              setMode(value);
              onVariantChange?.(value);
            }}
          >
            <option>HD</option>
            <option>Pixelated</option>
          </select>
        )}
        {visible.picker !== false && (
          <select
            className="dg-picker"
            aria-label="Graph style"
            value={current}
            onChange={(e) => {
              const next = e.target.value as Style;
              setSelection(next);
              onStyleChange?.(next);
            }}
          >
            {allowedStyles.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
      {visible.plot !== false && (
        <Plot
          key={current + mode}
          variant={mode}
          {...props}
          style={current}
          visible={visible}
          color={theme === "dark" && ink === "#242629" ? "#ededed" : ink}
        />
      )}
    </div>
  );
}
function Plot({
  data,
  visible: v = {},
  variant,
  hiddenIntervals,
  style = "Area",
  color = "#0ca474",
}: Options) {
  const [hover, set] = useState<number>();
  const pixel = variant === "Pixelated";
  const sweep = (index: number, size: number) => ({
    animationDelay: (index / size) * 3.8 - 4.8 + "s",
  });
  const series = v.series !== false;
  const tooltips = v.tooltip !== false;
  const gradient = useId();
  if (!data.length || !data.some((p) => p.value))
    return v.empty === false ? null : (
      <div className="empty">No commits in this period</div>
    );
  const n = data.length,
    max = Math.max(...data.map((p) => p.value)),
    step = Math.ceil(max / 4),
    top = step * 4;
  const groups = Array.from({ length: 7 }, (_, i) =>
    data.slice(Math.floor((i * n) / 7), Math.floor(((i + 1) * n) / 7)),
  ).filter((g) => g.length);
  if (style in inks)
    return (
      <Elements
        data={data}
        kind={style as ElementStyle}
        variant={variant}
        color={color}
        format={fmt}
        visible={v}
        hiddenIntervals={hiddenIntervals}
      />
    );
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (style === "Pie") {
    const sums = days.map((_, i) =>
      data.reduce(
        (a, p) => a + (new Date(p.date).getUTCDay() === i ? p.value : 0),
        0,
      ),
    );
    const slices = pixel ? pixelPie(sums) : null;
    let angle = 0;
    return (
      <div className="pie">
        <svg
          style={{ display: series ? undefined : "none" }}
          viewBox="-105 -105 210 210"
        >
          {sums.map((v, i) => {
            const a = angle,
              b = (angle += (v / sums.reduce((x, y) => x + y)) * 6.28318);
            return (
              <path
                key={i}
                className="dg-slice"
                style={sweep(i, 7)}
                fill={color}
                opacity={1 - i * 0.12}
                stroke={pixel ? "none" : "var(--surface)"}
                d={
                  slices?.[i] ??
                  `M0 0L${100 * Math.cos(a)} ${100 * Math.sin(a)}A100 100 0 ${b - a > Math.PI ? 1 : 0} 1 ${100 * Math.cos(b)} ${100 * Math.sin(b)}Z`
                }
              >
                {tooltips && <title>{days[i] + " · " + v}</title>}
              </path>
            );
          })}
        </svg>
        {v.legend !== false && (
          <div>
            {days.map((d, i) => (
              <div key={d}>
                <b style={{ color, opacity: 1 - i * 0.12 }}>
                  {pixel ? "■" : "●"}
                </b>{" "}
                {v.labels !== false && d} {v.numbers !== false && sums[i]}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  if (style === "Calendar") {
    const offset = new Date(data[0].date).getUTCDay();
    return (
      <div
        className="calendar"
        style={v.labels === false ? { gridTemplateColumns: "none" } : undefined}
      >
        {v.labels !== false && days.map((d) => <small key={d}>{d}</small>)}
        {Array.from({ length: offset }, (_, i) => (
          <span key={i} />
        ))}
        {data.map((p, i) => (
          <i
            className={p.value ? "dg-day" : undefined}
            key={p.date}
            title={tooltips ? fmt(p.date) + " · " + p.value : undefined}
            style={{
              ...sweep(i, n),
              background: color,
              visibility: series ? "visible" : "hidden",
              opacity: 0.07 + (0.93 * p.value) / max,
            }}
          />
        ))}
      </div>
    );
  }
  const candle = style === "Candles",
    bar = style === "Bars",
    m = candle ? groups.length : n;
  const x = (i: number) =>
      bar || candle || m === 1 ? ((i + 0.5) / m) * 1000 : (i / (m - 1)) * 1000,
    y = (v: number) => 200 - (v / top) * 200;
  const trace =
    pixel && ["Wave", "Line", "Area"].includes(style)
      ? pixelTrace(
          data.map((p) => y(p.value)),
          style === "Wave",
        )
      : "";
  const line = data.map((p, i) => x(i) + "," + y(p.value)).join(" ");
  const wave =
    style === "Wave"
      ? trace ||
        data
          .map((p, i) => {
            if (!i) return "M0 " + y(p.value);
            const mid = (x(i - 1) + x(i)) / 2;
            return (
              "C" +
              mid +
              " " +
              y(data[i - 1].value) +
              " " +
              mid +
              " " +
              y(p.value) +
              " " +
              x(i) +
              " " +
              y(p.value)
            );
          })
          .join(" ")
      : "";
  const h = hover !== undefined && hover < m ? hover : undefined;
  const label = (i: number) => fmt((candle ? groups[i][0] : data[i]).date);
  return (
    <div
      style={{
        position: "relative",
        height: 240,
        margin: "20px 18px 0 36px",
        color,
        fontSize: 12,
      }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: i * 50,
            width: "100%",
            borderTop: v.grid === false ? "none" : "1px dashed var(--rule)",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: -36,
              top: -7,
              color: "var(--muted)",
            }}
          >
            {v.numbers !== false && top - step * i}
          </span>
        </div>
      ))}
      <svg
        className="dg-cartesian"
        shapeRendering={pixel ? "crispEdges" : undefined}
        width="100%"
        height="200"
        preserveAspectRatio="none"
        viewBox="0 0 1000 200"
        style={{ position: "relative", overflow: "visible" }}
        onPointerLeave={() => set(undefined)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          set(
            Math.max(
              0,
              Math.min(
                m - 1,
                Math.round(
                  ((e.clientX - r.left) / r.width) *
                    (bar || candle ? m : m - 1) -
                    (bar || candle ? 0.5 : 0),
                ),
              ),
            ),
          );
        }}
      >
        <defs>
          <pattern
            id={gradient + "-dots"}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 0h3v3H0Z" fill={color} opacity=".46" />
          </pattern>
          <pattern
            id={gradient + "-levels"}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <rect width="6" height="5" fill={color} />
          </pattern>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".34" />
            <stop offset="100%" stopColor={color} stopOpacity=".015" />
          </linearGradient>
        </defs>
        {series && wave && (
          <>
            {v.fill !== false && (
              <path
                d={wave + " L1000 200H0Z"}
                fill={"url(#" + gradient + (pixel ? "-dots" : "") + ")"}
              />
            )}
            {v.line !== false && (
              <>
                {" "}
                <path
                  d={wave}
                  fill="none"
                  stroke={color}
                  strokeWidth={3}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  style={{
                    display: v.particles === false ? "none" : undefined,
                  }}
                  className="ripple"
                  d={wave}
                  fill="none"
                  stroke="white"
                  strokeOpacity=".65"
                  strokeWidth="1.5"
                  strokeDasharray="6 34"
                />
              </>
            )}
          </>
        )}
        {series && (style === "Area" || style === "Line") && (
          <>
            {style === "Area" && v.fill !== false && (
              <path
                d={(trace || "M" + line) + "L1000 200H0Z"}
                fill={"url(#" + gradient + (pixel ? "-dots" : "") + ")"}
              />
            )}
            {v.line !== false && (
              <>
                <path
                  d={trace || "M" + line}
                  stroke={color}
                  fill="none"
                  strokeWidth={pixel ? 4 : 2.7}
                  strokeLinejoin={pixel ? "miter" : "round"}
                  vectorEffect="non-scaling-stroke"
                />
                {v.particles !== false && (
                  <path
                    className="dg-runner"
                    d={trace || "M" + line}
                    pathLength="100"
                    fill="none"
                    stroke="white"
                    strokeOpacity=".86"
                    strokeWidth="2"
                    strokeDasharray="5 95"
                  />
                )}
              </>
            )}
          </>
        )}
        {series &&
          (candle
            ? groups.map((g, i) => {
                const v = g.map((p) => p.value),
                  a = y(v[0]),
                  b = y(v[v.length - 1]);
                return (
                  <g
                    key={i}
                    className="dg-candle"
                    style={sweep(i, m)}
                    stroke={color}
                    strokeWidth={pixel ? 3 : 1}
                  >
                    {tooltips && <title>{v.join(", ")}</title>}
                    <path
                      d={`M${x(i)} ${y(Math.max(...v))}V${y(Math.min(...v))}`}
                    />
                    <rect
                      x={x(i) - 24}
                      width="48"
                      y={Math.min(a, b)}
                      height={Math.max(2, Math.abs(a - b))}
                      fill={
                        a >= b
                          ? pixel
                            ? "url(#" + gradient + "-levels)"
                            : color
                          : "var(--surface)"
                      }
                    />
                  </g>
                );
              })
            : data.map((p, i) =>
                bar ? (
                  <rect
                    key={i}
                    className="dg-bar"
                    style={sweep(i, n)}
                    x={x(i) - 330 / n}
                    width={660 / n}
                    y={y(p.value)}
                    height={200 - y(p.value)}
                    rx={pixel ? 0 : 2}
                    fill={pixel ? "url(#" + gradient + "-levels)" : color}
                  />
                ) : style === "Dots" ||
                  (v.markers !== false && (i === h || i === n - 1)) ? (
                  <rect
                    key={i}
                    className="dg-point"
                    style={sweep(i, n)}
                    x={x(i) - 5}
                    y={y(p.value) - 5}
                    width={10}
                    height={10}
                    rx={pixel ? 0 : 5}
                    fill={color}
                    stroke="var(--surface)"
                    strokeWidth={pixel ? 1 : 2}
                  />
                ) : null,
              ))}
        {v.cursor !== false && h !== undefined && (
          <path
            d={"M" + x(h) + " 0v200"}
            stroke={color}
            strokeDasharray="4 4"
          />
        )}
      </svg>
      <div
        className="axis"
        style={{
          display: v.labels === false ? "none" : "flex",
          justifyContent: "space-between",
          marginTop: 12,
          color: "var(--muted)",
        }}
      >
        {Array.from({ length: Math.min(m, 7) }, (_, i) => (
          <span key={i}>
            {label(Math.round((i * (m - 1)) / Math.max(1, Math.min(m, 7) - 1)))}
          </span>
        ))}
      </div>
      {tooltips && h !== undefined && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: Math.min(65, x(h) / 10) + "%",
            background: "#202829",
            color: "white",
            padding: 9,
            borderRadius: 7,
            pointerEvents: "none",
          }}
        >
          {label(h)} ·{" "}
          {candle
            ? "O/H/L/C " +
              [
                groups[h][0].value,
                Math.max(...groups[h].map((p) => p.value)),
                Math.min(...groups[h].map((p) => p.value)),
                groups[h].at(-1)?.value,
              ].join("/")
            : data[h].value + " commits"}
        </div>
      )}
    </div>
  );
}
