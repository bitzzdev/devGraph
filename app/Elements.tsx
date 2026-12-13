import type { Point } from "./DevGraph";
export const inks = {
  Fire: "#f34b22",
  Water: "#1188ed",
  Mist: "#8194ab",
  Flower: "#e64997",
  Moon: "#8872ff",
  Sun: "#f59e0b",
  Thunder: "#d2a111",
  Wind: "#0aa78a",
};
export type ElementStyle = keyof typeof inks;

function Emblem({ kind }: { kind: ElementStyle }) {
  const rays = Array.from({ length: 12 }, (_, i) => i);
  switch (kind) {
    case "Fire":
      return (
        <g className="flare">
          <path d="M49 94C5 89 9 48 23 31Q21 49 35 54C26 27 57 22 45 2Q78 20 67 52Q83 46 79 31C96 67 85 90 49 94" />
          <path
            fill="var(--surface)"
            opacity=".76"
            d="M49 88Q25 81 42 58L45 68Q57 60 53 39Q79 79 49 88"
          />
          <path d="M45 86L53 68L58 85Z" />
        </g>
      );
    case "Water":
      return (
        <g className="swell">
          <path d="M4 77C27 64 21 10 65 12Q91 14 96 42L83 34L87 47Q63 27 56 51T98 76Q49 107 4 77" />
          <path
            fill="none"
            stroke="var(--surface)"
            strokeWidth="3"
            d="M9 78Q35 75 42 43T82 24M29 82Q42 77 47 66Q56 87 84 80"
          />
          <circle cx="77" cy="53" r="4" />
          <circle cx="88" cy="61" r="2" />
        </g>
      );
    case "Mist":
    case "Wind":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={kind === "Mist" ? 8 : 4}
        >
          {[0, 1, 2, 3].map((i) => (
            <path
              className="drift"
              style={{ animationDelay: -i * 0.7 + "s" }}
              key={i}
              opacity={1 - i * 0.16}
              transform={"translate(0 " + (i * 16 + 23) + ")"}
              d={
                kind === "Mist"
                  ? "M14 0Q30 -7 50 0T86 0"
                  : i % 2
                    ? "M14 0H64a9 9 0 1 0 -8 -12"
                    : "M25 0H85"
              }
            />
          ))}
        </g>
      );
    case "Flower":
      return (
        <g className="orbit">
          {rays.slice(0, 6).map((i) => (
            <path
              key={i}
              transform={"rotate(" + i * 60 + " 50 50)"}
              d="M50 49Q18 14 44 5L50 12L56 5Q82 14 50 49"
              opacity={i % 2 ? 0.75 : 1}
            />
          ))}
          <circle cx="50" cy="50" r="9" fill="var(--surface)" />
          <circle cx="50" cy="50" r="5" />
        </g>
      );
    case "Sun":
      return (
        <g className="orbit">
          <circle cx="50" cy="50" r="26" />
          {rays.map((i) => (
            <path
              key={i}
              transform={"rotate(" + i * 30 + " 50 50)"}
              d="M44 21Q51 15 53 2L56 21Z"
            />
          ))}
        </g>
      );
    case "Moon":
      return (
        <g className="swell">
          <path d="M62 7A44 44 0 1 0 93 69A39 39 0 0 1 62 7" />
          <path d="M72 20L76 34L89 38L76 42L72 55L68 42L55 38L68 34Z" />
        </g>
      );
    case "Thunder":
      return <path className="bolt" d="M54 4H87L59 38H84L25 98L42 56H15Z" />;
  }
}
export default function Elements({
  data,
  kind,
  color,
  format,
}: {
  data: Point[];
  kind: ElementStyle;
  color: string;
  format: (date: string) => string;
}) {
  const n = Math.min(data.length, 7);
  const bins = Array.from({ length: n }, (_, i) => {
    const slice = data.slice(
      Math.floor((i * data.length) / n),
      Math.floor(((i + 1) * data.length) / n),
    );
    const start = format(slice[0].date),
      end = format(slice.at(-1)!.date);
    return { start, end, total: slice.reduce((sum, p) => sum + p.value, 0) };
  });
  const peak = Math.max(...bins.map((b) => b.total), 1);
  return (
    <div className="elements" style={{ color }}>
      {bins.map(({ start, end, total }, i) => {
        const power = Math.sqrt(total / peak);
        return (
          <div key={i} title={start + " – " + end + " · " + total}>
            <div className="stage">
              {total > 0 && (
                <svg
                  aria-hidden
                  viewBox="0 0 100 100"
                  fill="currentColor"
                  style={{
                    width: 24 + 72 * power + "%",
                    opacity: 0.45 + 0.55 * power,
                    filter:
                      "drop-shadow(0 0 " +
                      power * 8 +
                      "px color-mix(in srgb,currentColor 45%,transparent))",
                    animationDelay: -i * 0.3 + "s",
                  }}
                >
                  <Emblem kind={kind} />
                </svg>
              )}
            </div>
            <b>{total}</b>
            <span>
              {start}
              {start !== end && (
                <>
                  <br />– {end}
                </>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
