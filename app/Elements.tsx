import type { CSSProperties } from "react";
import type { Point, Visibility } from "./DevGraph";
export const inks = {
  Serpent: "#22bb76",
  Insect: "#b379fa",
  Stone: "#b08966",
  Sound: "#f24ba0",
  Kitsune: "#ff6748",
  Koi: "#ff5477",
  Spirit: "#31dcca",
  Sigil: "#bc83ff",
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
    case "Serpent":
      return (
        <g className="dg-coil">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="13"
            strokeLinecap="round"
            d="M14 87C95 88 95 60 44 61S8 27 55 30"
          />
          <path d="M42 30Q51 4 87 25L95 35Q75 52 42 30Z" />
          <circle cx="74" cy="26" r="3.5" fill="var(--surface)" />
          <path d="M91 34L100 32L96 36L100 40Z" />
        </g>
      );
    case "Insect":
      return (
        <g>
          {[1, -1].map((k) => (
            <g key={k} transform={"translate(50 50) scale(" + k + " 1)"}>
              <g className="dg-wing">
                <path d="M0 4Q-7 -30 -46 -40Q-49 -5 -24 0Q-49 23 -21 39Q-5 32 0 4" />
                <path
                  fill="var(--surface)"
                  opacity=".65"
                  d="M-7 -4L-38 -30L-28 -8ZM-9 8L-30 15L-21 29Z"
                />
              </g>
            </g>
          ))}
          <path d="M48 42L36 21L50 35L64 21L52 42L54 59L50 77L46 59Z" />
        </g>
      );
    case "Stone":
      return (
        <g className="dg-stone">
          <path d="M4 68L15 29L51 8L87 26L97 66L62 91L28 87Z" />
          <path
            d="M15 29L51 41L87 26M51 41L62 91M4 68L51 41L97 66"
            fill="none"
            stroke="var(--surface)"
            strokeWidth="4"
          />
          <path opacity=".42" fill="var(--surface)" d="M51 41L87 26L97 66Z" />
        </g>
      );
    case "Sound":
      return (
        <g>
          {[28, 52, 76, 96, 76, 52, 28].map((h, i) => (
            <rect
              key={i}
              className="dg-beat"
              x={5 + 13 * i}
              y={50 - h / 2}
              width="10"
              height={h}
              rx="5"
              style={{ animationDelay: -i * 0.13 + "s" }}
            />
          ))}
        </g>
      );
    case "Kitsune":
      return (
        <g className="fox-mask">
          <path d="M12 48Q6 26 8 4Q27 10 36 24Q50 19 64 24Q73 10 92 4Q94 26 88 48L94 65Q72 73 60 89Q50 99 40 89Q28 73 6 65Z" />
          <g fill="var(--surface)">
            {[0, 1].map((i) => (
              <g
                key={i}
                transform={i ? "translate(100 0) scale(-1 1)" : undefined}
              >
                <path d="M15 15L29 27L17 37ZM13 60L35 66L26 67ZM24 72L40 70L34 76Z" />
                <path className="mask-eye" d="M18 43Q36 46 43 60Q25 60 18 43" />
              </g>
            ))}
            <path d="M50 26L56 37L50 49L44 37ZM43 77Q50 73 57 77L50 84Z" />
          </g>
        </g>
      );
    case "Koi":
      return (
        <g className="koi-swim">
          <path d="M20 38Q12 6 43 9Q74 14 69 53Q68 68 50 79Q65 73 81 83Q65 85 60 96Q45 91 43 78Q66 51 33 45Z" />
          <path
            opacity=".72"
            d="M29 35Q7 43 18 65L42 43M61 24Q82 22 86 43L63 38"
          />
          <path
            fill="var(--surface)"
            opacity=".8"
            d="M23 34Q42 40 57 17L64 27Q55 44 36 45ZM54 52L69 44L68 55L56 62Z"
          />
          <circle cx="29" cy="24" r="4" fill="var(--surface)" />
          <g
            className="koi-bubbles"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="10" cy="20" r="5" />
            <circle cx="19" cy="8" r="3" />
          </g>
        </g>
      );
    case "Spirit":
      return (
        <g className="lantern-spirit">
          <path d="M13 62Q7 28 42 22Q69 18 76 44Q78 72 95 50Q95 78 73 85Q58 91 41 80Q26 74 17 91Q12 81 13 62Z" />
          <g fill="var(--surface)">
            <ellipse cx="30" cy="51" rx="5" ry="8" />
            <ellipse cx="57" cy="51" rx="5" ry="8" />
            <path d="M38 59Q44 63 50 59Q44 72 38 59" />
          </g>
          <ellipse
            className="halo"
            cx="44"
            cy="11"
            rx="21"
            ry="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="halo"
            d="M84 10L87 21L97 24L87 27L84 38L81 27L71 24L81 21Z"
          />
        </g>
      );
    case "Sigil":
      return (
        <g>
          <g
            className="seal-ring"
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
          >
            <circle cx="50" cy="50" r="45" />
            <circle cx="50" cy="50" r="34" />
            {rays.map((i) => (
              <path
                key={i}
                transform={"rotate(" + i * 30 + " 50 50)"}
                d="M47 13L50 8L53 13"
              />
            ))}
          </g>
          <g className="seal-core">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              d="M50 16L68 50L50 84L32 50ZM16 50L50 32L84 50L50 68Z"
            />
            <path d="M50 38L58 50L50 62L42 50Z" />
          </g>
        </g>
      );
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
const raysForDust = Array.from({ length: 12 }, (_, i) => i);
export default function Elements({
  data,
  kind,
  color,
  format,
  visible: v = {},
  hiddenIntervals = [],
}: {
  data: Point[];
  visible?: Visibility;
  hiddenIntervals?: readonly number[];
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
        if (hiddenIntervals.includes(i)) return null;
        const power = Math.sqrt(total / peak);
        return (
          <div
            key={i}
            className={total ? "dg-active" : undefined}
            style={
              {
                "--phase": -i * 0.24 + "s",
                "--ink-effect": color,
              } as CSSProperties
            }
            title={
              v.tooltip === false
                ? undefined
                : start + " – " + end + " · " + total
            }
          >
            {v.series !== false && v.artwork !== false && (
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
                        v.glow === false
                          ? "none"
                          : "drop-shadow(0 0 " +
                            power * 8 +
                            "px color-mix(in srgb,currentColor 45%,transparent))",
                      animationDelay: -i * 0.3 + "s",
                    }}
                  >
                    <Emblem kind={kind} />
                  </svg>
                )}
              </div>
            )}
            {v.baseline !== false && <div className="dg-line" />}
            {v.numbers !== false && (
              <b className="dg-total">
                {String(total)
                  .split("")
                  .map((digit, j) => (
                    <i key={j} style={{ "--digit": j } as CSSProperties}>
                      {digit}
                    </i>
                  ))}
              </b>
            )}
            {total > 0 &&
              v.particles !== false &&
              (kind === "Fire" || kind === "Wind") && (
                <div aria-hidden className="dg-motes">
                  {raysForDust.map((j) => (
                    <i
                      key={j}
                      style={
                        {
                          "--dx": (j % 2 ? 1 : -1) * (6 + j * 3) + "px",
                          "--dy": -16 - ((j * 17) % 49) + "px",
                          "--lag": j * 0.045 + "s",
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
            {v.labels !== false && (
              <span className="dg-date">
                {start}
                {start !== end && (
                  <>
                    <br />– {end}
                  </>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
