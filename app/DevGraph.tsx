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
  type StyleDef,
} from "./registry";
import {
  Fragment,
  useId,
  useSyncExternalStore,
  useState,
  type CSSProperties,
  type ReactElement,
} from "react";

export type Point = { date: string; value: number };

/** Re-exported registry helpers so consumers can extend without touching DevGraph. */
export { registerStyle, registerAnimation, buildStyleTree, buildAnimationTree };
export type { StyleDef, AnimationDef };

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

export type AnimationMode = "Auto" | "StyleSpecific" | "Single" | "Off";

export type Variant = "HD" | "Pixelated";
export type Picker =
  | "backgroundPicker"
  | "rangePicker"
  | "colorPicker"
  | "categoryPicker"
  | "stylePicker"
  | "variantPicker"
  | "animationModePicker"
  | "animationPicker";

export const parts = [
  "backgroundPicker",
  "rangePicker",
  "colorPicker",
  "hexInput",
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
export type Part = (typeof parts)[number];
export type Visibility = Partial<Record<Part, boolean>>;

export const defaultRanges = [7, 30, 90, 365] as const;
type Theme = "dark" | "light" | "auto";

function readSiteTheme(): "dark" | "light" {
  for (const node of [document.documentElement, document.body]) {
    const mode = node?.dataset.theme;
    if (mode === "dark" || mode === "light") return mode;
    if (node?.classList.contains("dark")) return "dark";
    if (node?.classList.contains("light")) return "light";
  }
  const scheme = getComputedStyle(document.documentElement).colorScheme;
  if (scheme === "dark" || scheme === "light") return scheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function watchSiteTheme(refresh: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const observer = new MutationObserver(refresh);
  for (const node of [document.documentElement, document.body]) {
    if (node) observer.observe(node, { attributeFilter: ["data-theme", "class", "style"] });
  }
  media.addEventListener("change", refresh);
  return () => {
    media.removeEventListener("change", refresh);
    observer.disconnect();
  };
}

export type Options = {
  rangeDays?: number;
  defaultRangeDays?: number;
  allowedRanges?: readonly number[];
  onRangeChange?: (days: number) => void;

  category?: Category;
  animationMode?: "Auto" | AnimationMode | "Off";
  animation?: Style;
  allowedAnimations?: readonly Style[];
  allowedVariants?: readonly Variant[];
  allowedAnimationModes?: readonly ("Auto" | AnimationMode | "Off")[];
  pickerLayout?: "compact" | "stretch";
  pickerType?: "tree" | "native";
  pickerLabels?: Partial<Record<Picker, string>>;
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
  defaultColor?: string;
  colorPresets?: Readonly<Record<string, string>>;
  onColorChange?: (color: string) => void;
  theme?: Theme;
  /** Any CSS color, including a site variable. Omit for theme defaults. */
  background?: string;
  onBackgroundChange?: (color: string) => void;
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
  controlId: key,
  label,
  children,
  visible,
  collapsed,
  setCollapsed,
  width,
}: {
  controlId: Picker;
  label: string;
  children: ReactElement | null;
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
        flexBasis: typeof width === "number" ? width + "px" : width,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 4,
        marginBottom: 10,
      }}
    >
      <button
        type="button"
        aria-expanded={!isCollapsed}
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

export const typefaces = ["JetBrains Mono Variable", "Paper Mono"] as const;
export function fontStack(name: string = typefaces[0]) {
  const family = name === "JetBrains Mono" ? typefaces[0] : name;
  return [family, ...typefaces.filter((f) => f !== family), "monospace"].join(
    ",",
  );
}
export const defaultColors = {
  Sky: "#57adff",
  Emerald: "#059669",
  Blue: "#3478ec",
  Violet: "#8854e8",
  Pink: "#e44c92",
  Orange: "#f47c30",
  "B&W": "#242629",
};
export function normalizeHex(value: string) {
  const digits = value.trim().replace(/^#/, "");
  if (!/^(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(digits)) return undefined;
  return (
    "#" +
    (digits.length === 3
      ? digits
          .split("")
          .map((c) => c + c)
          .join("")
      : digits
    ).toLowerCase()
  );
}
function HexInput({
  label = "Custom hex",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const valid = draft === undefined || !!normalizeHex(draft);
  function finish() {
    const next = draft && normalizeHex(draft);
    if (next && next !== value) onChange(next);
    setDraft(undefined);
  }
  return (
    <div className="dg-hex">
      <span aria-hidden style={{ background: value || "var(--surface)" }} />
      <input
        type="text"
        aria-label={label}
        aria-invalid={!valid}
        spellCheck={false}
        placeholder="#RRGGBB"
        title="Enter three or six hex digits"
        value={draft ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          const next = normalizeHex(raw);
          if (next && raw.replace(/^#/, "").length === 6) onChange(next);
        }}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") {
            e.preventDefault();
            if (e.key === "Escape") setDraft(undefined);
            else finish();
          }
        }}
      />
    </div>
  );
}

export default function DevGraph({
  rangeDays,
  defaultRangeDays,
  allowedRanges = defaultRanges,
  onRangeChange,
  defaultColor = "",
  colorPresets = defaultColors,
  onColorChange,
  category = "All",
  animationMode = "Auto",
  animation = "Serpent",
  allowedAnimations = styles,
  allowedVariants = ["HD", "Pixelated"],
  allowedAnimationModes = ["Auto", "Single", "Off"],
  onCategoryChange,
  onAnimationChange,
  onAnimationModeChange,
  pickerLayout = "stretch",
  pickerType = "tree",
  pickerLabels = {},
  pickerWidths = {},
  theme: initialTheme = "auto",
  background = "",
  onBackgroundChange,
  ui = "Rounded",
  font = typefaces[0],
  style = "Area",
  onStyleChange,
  allowedStyles = styles,
  variant = "HD",
  onVariantChange,
  visible = {},
  ...props
}: Options) {
  const [themeMode, setTheme] = useChoice<Theme>(initialTheme);
  const siteTheme = useSyncExternalStore(watchSiteTheme, readSiteTheme, () => "dark" as const);
  const theme = themeMode === "auto" ? siteTheme : themeMode;
  const [surface, setSurface] = useChoice(background, onBackgroundChange);
  const [period, choosePeriod] = useChoice(
    String(rangeDays ?? defaultRangeDays ?? 0),
    (v) => onRangeChange?.(Number(v)),
  );
  const [picked, setPicked] = useChoice(
    props.color ?? defaultColor,
    onColorChange,
  );
  const [art, setArt] = useChoice(variant, onVariantChange);
  const [selection, select] = useChoice(style, onStyleChange);
  const [filter, setFilter] = useChoice(category, onCategoryChange);
  const [motion, setMotion] = useChoice(
    animationMode as "Auto" | AnimationMode | "Off",
    onAnimationModeChange as (v: string) => void,
  );
  const [single, setSingle] = useChoice(animation, onAnimationChange);
  const [controlCollapsed, setControlCollapsed] = useState<
    Record<string, boolean>
  >({});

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
    : (allowedModes[0] ?? "Off");

  const selected = allowedAnimations.includes(single)
    ? single
    : allowedAnimations[0];

  if (!current || !mode) return null;

  /** Resolve the animation effect applied to the chart. */
  let effect: string;
  if (action === "Off") {
    effect = "none";
  } else if (action === "Single") {
    effect = selected
      ? effectForAnimation(defaultAnimationForStyle(selected))
      : "none";
  } else {
    // Style-specific: each visual style uses its own default animation.
    effect = effectForAnimation(defaultAnimationForStyle(current));
  }

  /** Build the style tree for the picker (General/ and Anime/<name>/ groups). */
  const styleTree = buildStyleTree(choices);

  /** Build the animation tree from the registry (always all animations). */
  const animationTree = buildStyleTree(allowedAnimations);
  const labels = new Map(buildAnimationTree().map((a) => [a.value, a.label]));
  function nameEffects(nodes: typeof animationTree) {
    for (const node of nodes)
      if (node.children) nameEffects(node.children);
      else
        node.label =
          labels.get(defaultAnimationForStyle(node.value)) ?? node.label;
  }
  nameEffects(animationTree);
  function menu(
    key: Picker,
    label: string,
    value: string,
    items: readonly TreeItem[],
    change: (value: string) => void,
  ) {
    const title = pickerLabels[key] ?? label;
    if (pickerType === "tree")
      return (
        <TreeSelect
          ariaLabel={title}
          value={value}
          items={items}
          onChange={change}
        />
      );
    function options(nodes: readonly TreeItem[]): ReactElement[] {
      return nodes.map((n) =>
        n.children ? (
          n.children.some((c) => c.children) ? (
            <Fragment key={n.value}>{options(n.children)}</Fragment>
          ) : (
            <optgroup key={n.value} label={n.label}>
              {options(n.children)}
            </optgroup>
          )
        ) : (
          <option key={n.value} value={n.value}>
            {n.label}
          </option>
        ),
      );
    }
    return (
      <select
        className="dg-picker"
        aria-label={title}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options(items)}
      </select>
    );
  }

  /** Collapsible control helper bound to this instance's collapse state. */
  const control = (
    key: Picker,
    label: string,
    children: React.ReactElement | null,
    width?: string | number,
  ) => (
    <Control
      key={key}
      controlId={key}
      label={pickerLabels[key] ?? label}
      children={children}
      visible={visible}
      collapsed={controlCollapsed}
      setCollapsed={(p, v) => setControlCollapsed((c) => ({ ...c, [p]: v }))}
      width={width}
    />
  );

  const last = Date.parse(props.data.at(-1)?.date ?? "");
  const span = props.data.length
    ? Math.round((last - Date.parse(props.data[0].date)) / 86400000) + 1
    : 0;
  const days = Number(period) > 0 ? Number(period) : span;
  const ranges = Array.from(new Set([...allowedRanges, days]))
    .filter(
      (d) =>
        Number.isInteger(d) &&
        d > 0 &&
        (onRangeChange || d <= span || d === days),
    )
    .sort((a, b) => a - b);
  const rangeItems = ranges.map((d) => ({
    value: String(d),
    label: d === 365 ? "1 year" : d === 1 ? "1 day" : d + " days",
  }));
  const data =
    days < span
      ? props.data.filter(
          (point) => Date.parse(point.date) > last - days * 86400000,
        )
      : props.data;
  const overlay =
    !(current in inks) &&
    (effect === "Sun" || effect === "Serpent") &&
    data.some((p) => p.value);
  const color =
    normalizeHex(picked) ??
    (picked || inks[current as ElementStyle] || "#059669");
  const palette = Object.entries(colorPresets)
    .flatMap(([label, hex]) => {
      const value = normalizeHex(hex);
      return value ? [{ label, value, swatch: value }] : [];
    })
    .filter(
      (item, i, all) => all.findIndex((x) => x.value === item.value) === i,
    );
  if (!palette.some((p) => p.value === color))
    palette.unshift({ label: "Custom", value: color, swatch: color });
  const hex =
    visible.hexInput !== false ? (
      <HexInput value={color} onChange={setPicked} />
    ) : null;

  const ink = theme === "dark" && color === "#242629" ? "#ededed" : color;

  return (
    <div
      className="devgraph"
      data-theme={theme}
      data-theme-mode={themeMode}
      data-motion={
        visible.motion !== false && action !== "Off" && effect !== "none"
      }
      data-effect={effect}
      data-adapted={effect !== current}
      data-style={current}
      data-variant={mode}
      data-ui={ui}
      data-animation-mode={action}
      style={
        {
          fontFamily: fontStack(font),
          "--dg-accent": ink,
          "--surface": surface || undefined,
          colorScheme: theme,
        } as CSSProperties
      }
    >
      <div className="dg-selects" data-layout={pickerLayout}>
        {control(
          "categoryPicker",
          "Category",
          menu(
            "categoryPicker",
            "Category",
            active,
            categories.map((value) => ({ value, label: value })),
            (value) => {
              const c = value as Category;
              setFilter(c);
              if (c !== "All" && !groups[c].includes(current))
                select(groups[c].find((x) => allowedStyles.includes(x))!);
            },
          ),
          pickerWidths.categoryPicker,
        )}
        {control(
          "stylePicker",
          "Graph style",
          menu("stylePicker", "Graph style", current, styleTree, (v) =>
            select(v as Style),
          ),
          pickerWidths.stylePicker,
        )}
        {control(
          "variantPicker",
          "Art variant",
          <div style={{ width: "100%" }}>
            <select
              className="dg-picker"
              aria-label={pickerLabels.variantPicker ?? "Art variant"}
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
              aria-label={pickerLabels.animationModePicker ?? "Animation mode"}
              value={
                allowedAnimationModes.includes(motion as AnimationMode)
                  ? motion
                  : allowedAnimationModes[0]
              }
              onChange={(e) => {
                setMotion(e.target.value as "Auto" | AnimationMode | "Off");
              }}
              style={{ width: "100%" }}
            >
              {allowedAnimationModes.map((m) => {
                const label = m === "Auto" ? "Style-specific (Auto)" : m;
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
        {action === "Single" &&
          selected &&
          control(
            "animationPicker",
            "Animation",
            menu("animationPicker", "Animation", selected, animationTree, (v) =>
              setSingle(v as Style),
            ),
            pickerWidths.animationPicker,
          )}
        {control(
          "colorPicker",
          "Color",
          <div className="dg-colors">
            {hex}
            {pickerType === "tree" ? (
              <TreeSelect
                hideSearch
                ariaLabel={pickerLabels.colorPicker ?? "Color"}
                value={color}
                items={palette}
                onChange={setPicked}
              />
            ) : (
              menu("colorPicker", "Color", color, palette, setPicked)
            )}
          </div>,
          pickerWidths.colorPicker,
        )}
        {control(
          "backgroundPicker",
          "Background",
          <div className="dg-colors">
            <HexInput label="Background hex" value={normalizeHex(surface) ?? ""} onChange={setSurface} />
            {menu("backgroundPicker", "Background", surface || "default",
              [
                { label: "Reset", value: "default" },
                { label: "Charcoal", value: "#161518", swatch: "#161518" },
                { label: "Black", value: "#000000", swatch: "#000000" },
                { label: "White", value: "#ffffff", swatch: "#ffffff" },
                { label: "Transparent", value: "transparent" },
              ],
              (v) => setSurface(v === "default" ? background : v))}
          </div>,
          pickerWidths.backgroundPicker,
        )}
        {rangeItems.length > 0 &&
          control(
            "rangePicker",
            "Date range",
            menu(
              "rangePicker",
              "Date range",
              String(days),
              rangeItems,
              choosePeriod,
            ),
            pickerWidths.rangePicker,
          )}
        {visible.picker !== false && visible.colorPicker === false && hex && (
          <div className="dg-only-hex">{hex}</div>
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
              data={data}
              style={current}
              visible={visible}
              color={ink}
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
  const label = (i: number) => fmt((candle ? chartGroups[i][0] : data[i]).date);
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
