"use client";
import "@fontsource-variable/jetbrains-mono";
import "./graph.css";
import { pixelTrace, pixelPie } from "./Sprites";
import Elements, {
  Hunt,
  SolarBurst,
  inks,
  type ElementStyle,
} from "./Elements";
import { TreeSelect, type TreeItem } from "./TreeSelect";
import {
  buildStyleTree,
  buildAnimationTree,
  defaultAnimationForStyle,
  effectForAnimation,
  registerStyle,
  registerAnimation,
  type AnimationDef,
  type AnimationMode,
  type StyleDef,
} from "./registry";
import { useCallback, useId, useState } from "react";

export type Point = { date: string; value: number };

/** Re-exported registry helpers so consumers can extend without touching DevGraph. */
export { registerStyle, registerAnimation, buildStyleTree, buildAnimationTree };
export type { StyleDef, AnimationDef, AnimationMode };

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

/** Backward-compatible category list derived from the registry at import time. */
export const groups: Record<
  "General" | "Demon Slayer" | "Original Anime",
  readonly Style[]
> = {
  General: styles.slice(0, 8).sort(),
  "Demon Slayer": [
    "Fire",
    "Flower",
    "Insect",
    "Mist",
    "Moon",
    "Serpent",
    "Sound",
    "Stone",
    "Sun",
    "Thunder",
    "Water",
    "Wind",
  ],
  "Original Anime": ["Kitsune", "Koi", "Sigil", "Spirit"],
};
export type Category = "All" | keyof typeof groups;

export type Variant = "HD" | "Pixelated";
export type Visibility = Partial<
  Record<
    | "categoryPicker"
    | "stylePicker"
    | "variantPicker"
    | "animationModePicker"
    | "animationPicker"
    | "picker"
    | "plot"
    | "grid"
    | "line"
    | "fill"
    | "series"
    | "numbers"
    | "labels"
    | "legend"
    | "markers"
    | "tooltip"
    | "cursor"
    | "artwork"
    | "baseline"
    | "particles"
    | "glow"
    | "empty"
    | "motion"
    | boolean,
    boolean
  >
>;
export type Part = keyof Visibility;

export type Picker =
  | "categoryPicker"
  | "stylePicker"
  | "variantPicker"
  | "animationModePicker"
  | "animationPicker";

export const parts: readonly Part[] = [
  "categoryPicker",
  "stylePicker",
  "animationModePicker",
  "animationPicker",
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

export type Options = {
  category?: Category;
  animationMode?: "Auto" | AnimationMode | "Off";
  animation?: Style;
  allowedAnimations?: readonly Style[];
  allowedVariants?: readonly Variant[];
  allowedAnimationModes?: readonly ("Auto" | AnimationMode | "Off")[];
  pickerLayout?: "compact" | "stretch";
  pickerWidths?: Partial<Record<Picker, string | number>>;
  onCategoryChange?: (value: Category) => void;
  onAnimationModeChange?: (value: string) => void;
  onAnimationChange?: (value: Style) => void;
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

function useChoice<T extends string>(initial: T, notify?: (value: T) => void) {
  const [choice, set] = useState(initial);
  const [last, remember] = useState(initial);
  if (initial !== last) {
    remember(initial);
    set(initial);
  }
  return [
    choice,
    (value: T) => {
      set(value);
      notify?.(value);
    },
  ] as const;
}

/** A single configuration control, independently collapsible and hideable. */
function Control({
  key,
  label,
  children,
  visible,
  collapsed,
  setCollapsed,
  width,
}: {
  key: Picker;
  label: string;
  children: JSX.Element | null;
  visible: Visibility;
  collapsed: Record<string, boolean>;
  setCollapsed: (path: string, value: boolean) => void;
  width?: string | number;
}) {
  const hidden = visible.picker === false || visible[key] === false;
  if (hidden) return null;
  const isCollapsed = !!collapsed[key];
  return (
    <div
      className="dg-control"
      style={{
        flexBasis: typeof width === 'number' ? width + 'px' : width,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        marginBottom: 10,
      }}
    >
      <button
        type="button"
        aria-pressed={!isCollapsed}
        aria-label={`${label} ${isCollapsed ? "expand" : "collapse"}`}
        onClick={() => setCollapsed(key, !isCollapsed)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          padding: 6,
          fontSize: 12,
          fontWeight: 600,
          color: "var(--muted)",
          background: "transparent",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <span>{label}</span>
        <span style={{ fontSize: 10, opacity: 0.6 }}>
          {isCollapsed ? "expand" : "collapse"}
        </span>
      </button>
      <div
        style={{
          display: isCollapsed ? "none" : "flex",
          flexDirection: "column",
          gap: 4,
          width: "100%",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function DevGraph({
  category = "All",
  animationMode = "Auto",
  animation = "Serpent",
  allowedAnimations = styles,
  allowedVariants = ["HD", "Pixelated"],
  allowedAnimationModes = ["Auto", "StyleSpecific", "Single", "Off"],
  onCategoryChange,
  onAnimationChange,
  onAnimationModeChange,
  pickerLayout = "stretch",
  pickerWidths = {},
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
  const [art, setArt] = useChoice(variant, onVariantChange);
  const [selection, select] = useChoice(style, onStyleChange);
  const [filter, setFilter] = useChoice(category, onCategoryChange);
  const [motion, setMotion] = useChoice(
    animationMode as "Auto" | AnimationMode | "Off",
    onAnimationModeChange as (v: string) => void,
  );
  const [single, setSingle] = useChoice(animation, onAnimationChange);
  const [controlCollapsed, setControlCollapsed] = useState<Record<string, boolean>>(
    {},
  );

  const categories: Category[] = [
    "All",
    ...(Object.keys(groups) as (keyof typeof groups)[]).filter((c) =>
      groups[c].some((x) => allowedStyles.includes(x)),
    ),
  ];
  const active = categories.includes(filter) ? filter : "All";
  const choices =
    active === "All"
      ? allowedStyles
      : groups[active].filter((x) => allowedStyles.includes(x));
  const current = choices.includes(selection) ? selection : choices[0];
  const mode = allowedVariants.includes(art) ? art : allowedVariants[0];

  const normalizedMode: AnimationMode =
    motion === "Auto" ? "StyleSpecific" : (motion as AnimationMode);
  const allowedModes = allowedAnimationModes.map((m) =>
    m === "Auto" ? "StyleSpecific" : m,
  ) as readonly AnimationMode[];
  const action = allowedModes.includes(normalizedMode)
    ? normalizedMode
    : (allowedModes[0] ?? "StyleSpecific");

  const selected = allowedAnimations.includes(single)
    ? single
    : allowedAnimations[0];

  if (!current || !mode) return null;

  /** Resolve the animation effect applied to the chart. */
  let effect: string;
  if (action === "Off") {
    effect = "none";
  } else if (action === "Single") {
    effect = effectForAnimation(defaultAnimationForStyle(selected));
  } else {
    // Style-specific: each visual style uses its own default animation.
    effect = effectForAnimation(defaultAnimationForStyle(current));
  }

  /** Build the style tree for the picker (General/ and Anime/<name>/ groups). */
  const styleTree = buildStyleTree(allowedStyles);

  /** Build the animation tree from the registry (always all animations). */
  const animationTree = buildAnimationTree();

  /** Collapsible control helper bound to this instance's collapse state. */
  const control = (
    key: Picker,
    label: string,
    children: JSX.Element | null,
    width?: string | number,
  ) => (
    <Control
      key={key}
      label={label}
      children={children}
      visible={visible}
      collapsed={controlCollapsed}
      setCollapsed={(p, v) =>
        setControlCollapsed((c) => ({ ...c, [p]: v }))
      }
      width={width}
    />
  );

  const overlay =
    !(current in inks) &&
    (effect === "Sun" || effect === "Serpent") &&
    props.data.some((p) => p.value);
  const ink = props.color ?? inks[current as ElementStyle] ?? "#059669";

  return (
    <div
      className="devgraph"
      data-theme={theme}
      data-motion={
        visible.motion !== false && action !== "Off" && !!effect
      }
      data-effect={effect}
      data-style={current}
      data-variant={mode}
      data-ui={ui}
      data-animation-mode={action}
      style={{ fontFamily: font + ",monospace" }}
    >
      <div className="dg-selects" data-layout={pickerLayout}>
        {control(
          "categoryPicker",
          "Category",
          <div style={{ width: "100%" }}>
            <TreeSelect
              value={active}
              onChange={(c) => {
                setFilter(c as Category);
                onCategoryChange?.(c as Category);
                if (c !== "All" && !groups[c as keyof typeof groups].includes(current)) {
                  const next = groups[c as keyof typeof groups].find((x) =>
                    allowedStyles.includes(x),
                  );
                  if (next) {
                    select(next);
                    onStyleChange?.(next);
                  }
                }
              }}
              items={[
                { value: "All", label: "All styles" },
                ...buildStyleTree(allowedStyles).map((g) => ({
                  value: g.value,
                  label: g.label,
                  children: g.children?.map((s) => ({
                    value: s.value,
                    label: s.label,
                  })),
                })),
              ] as readonly TreeItem[]}
              ariaLabel="Chart category"
              width={pickerWidths.categoryPicker}
            />
          </div>,
          pickerWidths.categoryPicker,
        )}
        {control(
          "stylePicker",
          "Graph style",
          <div style={{ width: "100%" }}>
            <TreeSelect
              value={current}
              onChange={(v) => {
                select(v as Style);
                onStyleChange?.(v as Style);
              }}
              items={styleTree}
              ariaLabel="Graph style"
              width={pickerWidths.stylePicker}
            />
          </div>,
          pickerWidths.stylePicker,
        )}
        {control(
          "variantPicker",
          "Art variant",
          <div style={{ width: "100%" }}>
            <select
              className="dg-picker"
              aria-label="Art variant"
              value={mode}
              onChange={(e) => setArt(e.target.value as Variant)}
              style={{ width: "100%" }}
            >
              {allowedVariants.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>,
          pickerWidths.variantPicker,
        )}
        {control(
          "animationModePicker",
          "Animation mode",
          <div style={{ width: "100%" }}>
            <select
              className="dg-picker"
              aria-label="Animation mode"
              value={motion}
              onChange={(e) => {
                setMotion(e.target.value as "Auto" | AnimationMode | "Off");
                onAnimationModeChange?.(e.target.value);
              }}
              style={{ width: "100%" }}
            >
              {allowedAnimationModes.map((m) => {
                const label =
                  m === "Auto" ? "Style-specific (Auto)" : m;
                return (
                  <option key={m} value={m}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>,
          pickerWidths.animationModePicker,
        )}
        {action === "Single" && (
          control(
            "animationPicker",
            "Shared animation",
            <div style={{ width: "100%" }}>
              <TreeSelect
                value={selected}
                onChange={(v) => {
                  setSingle(v as Style);
                  onAnimationChange?.(v as Style);
                }}
                items={animationTree}
                ariaLabel="Shared animation"
                width={pickerWidths.animationPicker}
              />
            </div>,
            pickerWidths.animationPicker,
          )
        )}
      </div>
      {visible.plot !== false && (
        <div
          className={overlay ? "dg-overlay" : undefined}
          style={overlay ? { color: ink } : undefined}
        >
          <div className={overlay ? "dg-content" : undefined}>
            <Plot
              key={current + mode + effect + action}
              animation={effect === "none" ? undefined : (effect as Style)}
              variant={mode}
              {...props}
              style={current}
              visible={visible}
              color={
                theme === "dark" && ink === "#242629" ? "#ededed" : ink
              }
            />
          </div>
          {overlay &&
            visible.artwork !== false &&
            visible.series !== false &&
            (effect === "Sun" ? (
              <SolarBurst
                pixel={mode === "Pixelated"}
                particles={visible.particles !== false}
              />
            ) : (
              <Hunt top="50%" />
            ))}
        </div>
      )}
    </div>
  );
}

function Plot({
  animation,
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
  const chartGroups = Array.from({ length: 7 }, (_, i) =>
    data.slice(Math.floor((i * n) / 7), Math.floor(((i + 1) * n) / 7)),
  ).filter((g) => g.length);
  if (style in inks)
    return (
      <Elements
        data={data}
        art={style as ElementStyle}
        kind={animation ?? style}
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
    m = candle ? chartGroups.length : n;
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
  const label = (i: number) =>
    fmt((candle ? chartGroups[i][0] : data[i]).date);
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
          className="dg-gridline"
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
            height="5"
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
            ? chartGroups.map((g, i) => {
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
                    height="10"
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
                chartGroups[h][0].value,
                Math.max(...chartGroups[h].map((p) => p.value)),
                Math.min(...chartGroups[h].map((p) => p.value)),
                chartGroups[h].at(-1)?.value,
              ].join("/")
            : data[h].value + " commits"}
        </div>
      )}
    </div>
  );
}
