"use client";
import "./graph.css";
import { useId, useState } from "react";
export type Point = { date: string; value: number };
export type Style =
  "Area" | "Line" | "Bars" | "Candles" | "Pie" | "Calendar" | "Dots";
export type Options = { data: Point[]; style?: Style; color?: string };
const fmt = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export default function DevGraph({
  data,
  style = "Area",
  color = "#0ca474",
}: Options) {
  const [hover, set] = useState<number>();
  const gradient = useId();
  if (!data.length || !data.some((p) => p.value))
    return <div className="empty">No commits in this period</div>;
  const n = data.length,
    max = Math.max(...data.map((p) => p.value)),
    step = Math.ceil(max / 4),
    top = step * 4;
  const groups = Array.from({ length: 7 }, (_, i) =>
    data.slice(Math.floor((i * n) / 7), Math.floor(((i + 1) * n) / 7)),
  ).filter((g) => g.length);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (style === "Pie") {
    const sums = days.map((_, i) =>
      data.reduce(
        (a, p) => a + (new Date(p.date).getUTCDay() === i ? p.value : 0),
        0,
      ),
    );
    let angle = 0;
    return (
      <div className="pie">
        <svg viewBox="-105 -105 210 210">
          {sums.map((v, i) => {
            const a = angle,
              b = (angle += (v / sums.reduce((x, y) => x + y)) * 6.28318);
            return (
              <path
                key={i}
                fill={color}
                opacity={1 - i * 0.12}
                stroke="white"
                d={`M0 0L${100 * Math.cos(a)} ${100 * Math.sin(a)}A100 100 0 ${b - a > Math.PI ? 1 : 0} 1 ${100 * Math.cos(b)} ${100 * Math.sin(b)}Z`}
              >
                <title>
                  {days[i] + " · " + v}
                </title>
              </path>
            );
          })}
        </svg>
        <div>
          {days.map((d, i) => (
            <div key={d}>
              <b style={{ color, opacity: 1 - i * 0.12 }}>●</b> {d} {sums[i]}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (style === "Calendar") {
    const offset = new Date(data[0].date).getUTCDay();
    return (
      <div className="calendar">
        {days.map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={i} />
        ))}
        {data.map((p) => (
          <i
            key={p.date}
            title={fmt(p.date) + " · " + p.value}
            style={{
              background: color,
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
  const line = data.map((p, i) => x(i) + "," + y(p.value)).join(" ");
  const h = hover !== undefined && hover < m ? hover : undefined;
  const label = (i: number) => fmt((candle ? groups[i][0] : data[i]).date);
  return (
    <div
      style={{
        position: "relative",
        height: 240,
        margin: "20px 18px 0 36px",
        color,
        font: "12px Arial",
      }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: i * 50,
            width: "100%",
            borderTop: "1px dashed #e1e6e6",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: -36,
              top: -7,
              color: "#777f85",
            }}
          >
            {top - step * i}
          </span>
        </div>
      ))}
      <svg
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
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".34" />
            <stop offset="100%" stopColor={color} stopOpacity=".015" />
          </linearGradient>
        </defs>
        {style === "Area" && (
          <polygon
            points={"0,200 " + line + " 1000,200"}
            fill={"url(#" + gradient + ")"}
          />
        )}
        {(style === "Area" || style === "Line") && (
          <polyline
            points={line}
            stroke={color}
            fill="none"
            strokeWidth="2.7"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {candle
          ? groups.map((g, i) => {
              const v = g.map((p) => p.value),
                a = y(v[0]),
                b = y(v[v.length - 1]);
              return (
                <g key={i} stroke={color}>
                  <title>{v.join(", ")}</title>
                  <path
                    d={`M${x(i)} ${y(Math.max(...v))}V${y(Math.min(...v))}`}
                  />
                  <rect
                    x={x(i) - 24}
                    width="48"
                    y={Math.min(a, b)}
                    height={Math.max(2, Math.abs(a - b))}
                    fill={a >= b ? color : "white"}
                  />
                </g>
              );
            })
          : data.map((p, i) =>
              bar ? (
                <rect
                  key={i}
                  x={x(i) - 330 / n}
                  width={660 / n}
                  y={y(p.value)}
                  height={200 - y(p.value)}
                  rx="2"
                  fill={color}
                />
              ) : style === "Dots" || i === h || i === n - 1 ? (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(p.value)}
                  r="4.6"
                  fill={color}
                  stroke="white"
                  strokeWidth="2"
                />
              ) : null,
            )}
        {h !== undefined && (
          <path
            d={"M" + x(h) + " 0v200"}
            stroke={color}
            strokeDasharray="4 4"
          />
        )}
      </svg>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 12,
          color: "#737c83",
        }}
      >
        {Array.from({ length: Math.min(m, 7) }, (_, i) => (
          <span key={i}>
            {label(Math.round((i * (m - 1)) / Math.max(1, Math.min(m, 7) - 1)))}
          </span>
        ))}
      </div>
      {h !== undefined && (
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
