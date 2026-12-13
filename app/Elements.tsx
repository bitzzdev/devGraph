import Sprite, { PixelDigit } from "./Sprites";
import { useId, type CSSProperties } from "react";
import type { Point, Visibility, Variant, Style } from "./DevGraph";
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
            strokeWidth="15"
            strokeLinecap="round"
            d="M14 87C95 88 95 60 44 61S8 27 55 30"
          />
          <path
            d="M14 84C95 85 95 57 44 58S8 24 55 27"
            stroke="var(--gleam)"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M15 88C95 89 95 61 44 62S8 28 55 31"
            stroke="var(--shade)"
            strokeWidth="7"
            strokeDasharray="2 7"
            fill="none"
          />
          <path d="M42 30Q49 10 68 16L84 23L95 33L92 37L73 35L87 43Q59 48 42 30Z" />
          <path d="M50 26Q64 12 84 25L65 22Z" fill="var(--gleam)" />
          <circle cx="74" cy="26" r="3.5" fill="var(--surface)" />
          <path d="M81 36L103 34L98 37L103 40Z" />
        </g>
      );
    case "Insect":
      return (
        <g>
          {[1, -1].map((k) => (
            <g key={k} transform={"translate(50 50) scale(" + k + " 1)"}>
              <g className="dg-wing">
                <path
                  d="M-2 0L-46 -43Q-53 -5 -28 1Q-47 20 -20 44L-6 16Z"
                  fill="var(--shade)"
                />
                <path d="M0 4Q-7 -30 -46 -40Q-49 -5 -24 0Q-49 23 -21 39Q-5 32 0 4" />
                <path
                  fill="var(--surface)"
                  opacity=".65"
                  d="M-7 -4L-38 -30L-28 -8ZM-9 8L-30 15L-21 29Z"
                />
                {[0, 1, 2, 3].map((i) => (
                  <circle
                    key={i}
                    cx={-41 + i * 3}
                    cy={-24 + i * 7}
                    r="1.7"
                    fill="var(--gleam)"
                  />
                ))}
                <path
                  d="M-6 1L-36 -19M-6 4L-24 23"
                  stroke="currentColor"
                  strokeWidth="2"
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
            d="M15 29L51 41L87 26M51 41L62 91M4 68L51 41L97 66M51 8L38 23L51 41L67 19M15 29L28 87M87 26L78 78"
            fill="none"
            stroke="var(--surface)"
            strokeWidth="1.8"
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
          <path
            fill="var(--gleam)"
            opacity=".72"
            d="M50 23L50 92L28 71L9 64L16 42L8 4L36 24Z"
          />
          <path
            d="M16 39L32 32L41 43L30 37ZM84 39L68 32L59 43L70 37ZM25 56L39 64L30 63ZM75 56L61 64L70 63Z"
            fill="var(--shade)"
          />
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
          <path
            stroke="var(--gleam)"
            strokeWidth="1.8"
            fill="none"
            d="M22 20Q8 29 4 44M26 14Q14 13 9 6M40 39q6 8 10 0q6 8 10 0M47 45q6 8 10 0q6 8 10 0M54 62Q55 66 63 61"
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
            <path
              fill="var(--shade)"
              opacity=".7"
              d="M15 64Q50 81 77 51Q81 69 94 51Q85 90 41 80Q27 74 17 90Z"
            />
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
          <path
            fill="var(--gleam)"
            d="M45 86Q31 67 51 55Q48 67 57 60Q65 80 45 86M27 29Q27 18 37 10Q37 23 27 29M86 47Q85 34 94 30Z"
          />
          <path
            d="M19 50Q8 88 47 94Q22 85 19 50M62 87Q87 76 83 50Q78 68 62 87"
            fill="var(--bright)"
          />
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
          <path
            d="M5 76Q28 67 34 37Q46 2 76 14Q47 10 42 43Q34 71 5 76M45 77Q75 97 98 76Q75 104 45 77"
            fill="var(--gleam)"
          />
          <circle cx="77" cy="53" r="4" />
          <circle cx="88" cy="61" r="2" />
        </g>
      );
    case "Mist":
      return (
        <g className="swell">
          <path d="M3 58Q7 43 20 45Q19 24 38 27Q56 2 74 35Q95 34 97 57Q73 49 55 55T3 58" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              className="drift"
              style={{ animationDelay: -i * 0.7 + "s" }}
              transform={"translate(0 " + (i * 10 + 64) + ")"}
              d="M4 0Q26 -8 55 -3T94 0Q72 7 50 2T4 0"
              opacity={1 - i * 0.22}
            />
          ))}
        </g>
      );
    case "Wind":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth={4}
        >
          {[0, 1, 2, 3].map((i) => (
            <path
              className="drift"
              style={{ animationDelay: -i * 0.7 + "s" }}
              key={i}
              opacity={1 - i * 0.16}
              transform={"translate(0 " + (i * 16 + 23) + ")"}
              d={i % 2 ? "M14 0H64a9 9 0 1 0 -8 -12" : "M25 0H85"}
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
          {rays.map((i) => (
            <path
              key={i}
              transform={"rotate(" + i * 30 + " 50 50)"}
              d="M50 49L48 24L50 15L52 24Z"
              opacity={i % 2 ? 0.5 : 0.92}
              fill="var(--gleam)"
            />
          ))}
          <circle cx="50" cy="50" r="9" fill="var(--surface)" />
          <circle cx="50" cy="50" r="5" />
        </g>
      );
    case "Sun":
      return (
        <g className="dg-corona">
          <circle
            cx="50"
            cy="50"
            r="33"
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
            strokeDasharray="1 2"
          />
          <g className="orbit">
            {rays.map((i) => (
              <path
                key={i}
                transform={"rotate(" + i * 30 + " 50 50)"}
                d="M41 21Q52 22 56 0Q57 13 52 20L58 15Q53 27 41 21"
              />
            ))}
          </g>
          <circle
            cx="50"
            cy="50"
            r="27"
            stroke="var(--bright)"
            strokeWidth="2"
          />
          <path
            d="M26 53Q26 20 61 28Q35 29 26 53M35 65Q55 75 71 49Q64 77 35 65"
            fill="var(--gleam)"
          />
          <circle cx="50" cy="50" r="14" fill="var(--gleam)" opacity=".85" />
        </g>
      );
    case "Moon":
      return (
        <g className="swell">
          <path d="M62 7A44 44 0 1 0 93 69A39 39 0 0 1 62 7" />
          <path
            fill="var(--gleam)"
            d="M51 12Q1 50 56 88Q-14 54 51 12M43 36L45 43L52 45L45 47L43 54L41 47L34 45L41 43Z"
          />
          <circle cx="83" cy="16" r="2.5" />
          <circle cx="58" cy="57" r="2" />
          <path d="M72 20L76 34L89 38L76 42L72 55L68 42L55 38L68 34Z" />
        </g>
      );
    case "Thunder":
      return (
        <g className="bolt">
          <path d="M54 4H87L59 38H84L25 98L42 56H15Z" />
          <path d="M58 10H72L46 44H70L36 81L52 50H30Z" fill="var(--gleam)" />
          <path
            d="M28 26L12 36L21 35L4 55M88 55L68 73L82 68L66 91"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </g>
      );
  }
}
export function SolarBurst({
  pixel,
  particles,
}: {
  pixel: boolean;
  particles: boolean;
}) {
  return (
    <aside aria-hidden className="dg-solar">
      {particles && (
        <>
          <svg
            className="dg-blast"
            viewBox="-100 -100 200 200"
            fill="currentColor"
          >
            {Array.from({ length: 40 }, (_, i) => (
              <g key={i} transform={"rotate(" + i * 9 + ")"}>
                <path
                  opacity={0.35 + (i % 4) * 0.2}
                  d={
                    pixel
                      ? "M-1 14h2v" + (12 + (i % 5) * 9) + "h-2Z"
                      : "M0 6L1 22L0 " + (40 + (i % 5) * 11) + "L-1 22Z"
                  }
                />
                <rect
                  x="-1"
                  y={50 + (i % 7) * 6}
                  width={pixel ? 3 : 1.5}
                  height={pixel ? 3 : 1.5}
                />
              </g>
            ))}
          </svg>
          <i className="dg-orbit-ring" />
          <i className="dg-orbit-ring dg-echo" />
          <i className="dg-lens" />
        </>
      )}
      <svg
        className="dg-star"
        viewBox={pixel ? "0 0 16 16" : "-4 -4 108 108"}
        fill="currentColor"
      >
        {pixel ? (
          <Sprite kind="Sun" />
        ) : (
          <>
            <Emblem kind="Sun" />
            <circle cx="50" cy="50" r="19" fill="var(--gleam)" />
          </>
        )}
      </svg>
    </aside>
  );
}

// The traveling sprite and per-column reaction run on the same timeline.
function Passage({ kind, pixel }: { kind: ElementStyle; pixel: boolean }) {
  return (
    <aside className="dg-pass" aria-hidden>
      <svg viewBox={pixel ? "0 0 16 16" : "0 0 100 100"} fill="currentColor">
        {pixel ? <Sprite kind={kind} /> : <Emblem kind={kind} />}
      </svg>
    </aside>
  );
}
const raysForDust = Array.from({ length: 12 }, (_, i) => i);
export default function Elements({
  data,
  kind,
  art,
  color,
  format,
  visible: v = {},
  variant = "HD",
  hiddenIntervals = [],
}: {
  data: Point[];
  variant?: Variant;
  visible?: Visibility;
  hiddenIntervals?: readonly number[];
  kind: Style;
  art: ElementStyle;
  color: string;
  format: (date: string) => string;
}) {
  const paint = useId();
  const pixel = variant === "Pixelated";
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
  const shown = bins.filter((_, i) => !hiddenIntervals.includes(i));
  const peak = Math.max(...bins.map((b) => b.total), 1);
  const artwork = v.artwork !== false && v.series !== false;
  const scene = artwork && shown.some((bin) => bin.total > 0);
  return (
    <div
      className="dg-scroll"
      data-artwork={artwork}
      data-glow={v.glow !== false}
    >
      <div className="elements" style={{ color }}>
        {shown.map(({ start, end, total }, i) => {
          const power = Math.sqrt(total / peak);
          const slot = (i + 0.5) / shown.length;
          const center = (shown.length - 1) / 2 - i;
          return (
            <div
              key={i}
              className={total || kind === "Serpent" ? "dg-active" : undefined}
              style={
                {
                  "--phase": kind === "Sun" ? "0s" : slot * 2.5 - 1.3 - 5 + "s",
                  "--center": center,
                  "--arc": (i % 2 ? 1 : -1) * (16 + power * 32) + "px",
                  "--bite": ((i + 0.5) / shown.length) * 3.6 + "s",
                  "--slot": (i + 0.5) / shown.length,

                  "--ink-effect": color,
                } as CSSProperties
              }
              title={
                v.tooltip === false
                  ? undefined
                  : start + " – " + end + " · " + total
              }
            >
              {artwork && (
                <div className="stage">
                  {total > 0 && (
                    <svg
                      aria-hidden
                      viewBox={pixel ? "0 0 16 16" : "-6 -6 112 112"}
                      fill={pixel ? "currentColor" : "url(#" + paint + i + ")"}
                      style={{
                        width: 30 + 66 * power + "%",
                        opacity: 0.76 + 0.24 * power,
                        filter:
                          pixel || v.glow === false
                            ? "none"
                            : "drop-shadow(0 0 " +
                              power * 8 +
                              "px color-mix(in srgb,currentColor 45%,transparent))",
                        animationDelay:
                          kind === "Stone" ? undefined : -i * 0.3 + "s",
                      }}
                    >
                      {pixel ? (
                        <Sprite kind={art} />
                      ) : (
                        <>
                          <defs>
                            <linearGradient
                              id={paint + i}
                              x1="18%"
                              y1="0%"
                              x2="74%"
                              y2="100%"
                            >
                              <stop stopColor="var(--gleam)" />
                              <stop offset=".32" stopColor="var(--bright)" />
                              <stop offset=".56" stopColor="currentColor" />
                              <stop offset=".82" stopColor="var(--shade)" />
                              <stop offset="1" stopColor="var(--bright)" />
                            </linearGradient>
                          </defs>
                          <Emblem kind={art} />
                        </>
                      )}
                    </svg>
                  )}
                </div>
              )}
              {v.baseline !== false && <div className="dg-line" />}
              {v.numbers !== false && (
                <b className="dg-total" aria-label={String(total)}>
                  {String(total)
                    .split("")
                    .map((digit, j) => (
                      <i
                        key={j}
                        style={
                          {
                            "--digit": j,
                            "--launch":
                              (j % 2 ? -1 : 1) *
                                (i % 2 ? 1 : -1) *
                                (30 + 5 * j) +
                              "px",
                            "--rise": -(36 + (((i + j) * 23) % 58)) + "px",
                          } as CSSProperties
                        }
                      >
                        {pixel ? <PixelDigit digit={digit} /> : digit}
                      </i>
                    ))}
                </b>
              )}
              {total > 0 &&
                v.particles !== false &&
                [
                  "Fire",
                  "Wind",
                  "Sun",
                  "Flower",
                  "Water",
                  "Thunder",
                  "Stone",
                  "Insect",
                ].includes(kind) && (
                  <div aria-hidden className="dg-motes">
                    {raysForDust.map((j) => (
                      <i
                        key={j}
                        style={
                          {
                            "--dx": (j % 2 ? 1 : -1) * (6 + j * 3) + "px",
                            "--dy": -16 - ((j * 17) % 49) + "px",
                            "--lag": j * 0.045 + "s",
                            "--angle": j * 30 + "deg",
                            "--distance": 38 + power * 32 + (j % 3) * 10 + "px",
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
        {scene && kind === "Sun" && (
          <SolarBurst pixel={pixel} particles={v.particles !== false} />
        )}
        {scene &&
          kind !== "Sun" &&
          kind !== "Serpent" &&
          ["Wind", "Water", "Koi", "Insect"].includes(kind) &&
          v.particles !== false && (
            <Passage kind={kind as ElementStyle} pixel={pixel} />
          )}
        {kind === "Serpent" &&
          shown.length > 0 &&
          v.artwork !== false &&
          v.series !== false &&
          (v.numbers !== false || v.baseline !== false) && (
            <Hunt
              top={v.baseline === false ? 153 : v.numbers === false ? 143 : 165}
            />
          )}
      </div>
    </div>
  );
}

export function Hunt({ top }: { top: number | string }) {
  return (
    <aside aria-hidden className="dg-hunt" style={{ top }}>
      <div>
        {Array.from({ length: 12 }, (_, j) => (
          <i key={j} style={{ "--segment": j } as CSSProperties} />
        ))}
        <b>
          <i />
        </b>
      </div>
    </aside>
  );
}
