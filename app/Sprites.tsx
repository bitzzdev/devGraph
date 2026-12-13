import type { ElementStyle } from "./Elements";

// Hand-drawn silhouettes. Each hexadecimal row represents 16 pixels.
const sprites: Record<ElementStyle, string> = {
  Serpent:
    "0000 01e0 07f8 0fbc 1ffe 3f00 3800 3ff0 1ff8 03fc 001c 381c 3ffc 1ff8 0ff0 0000",
  Insect:
    "0000 c003 e427 f66f f99f 7bde 3ffc 1ff8 07e0 1ff8 3ffc 3bde 39dc 1998 1008 0000",
  Stone:
    "0000 03c0 0ff0 1ff8 3c7c 7e3e 7f1e fe8f fd8f fbc7 77e6 6fe6 3ff4 0ff8 03e0 0000",
  Sound:
    "0000 0180 0180 0180 0db0 0db0 6db6 6db6 6db6 6db6 0db0 0db0 0180 0180 0180 0000",
  Kitsune:
    "8001 c003 e007 f00f dbdb cff3 7e7e 7fff 63c6 783e 3e7c 1ff8 0e70 07e0 03c0 0180",
  Koi: "0000 0f00 1f80 37c0 3fe0 1cf8 0ff8 1f70 33f0 01e0 03c0 0380 03c0 07f0 0e78 0000",
  Spirit:
    "07e0 1818 07e0 0000 0fe0 1ff0 3ff8 37b8 37b8 3ff9 3cfa 3ffe 3ffc 39f0 2000 0000",
  Sigil:
    "0180 07e0 1998 324c 2424 4422 9999 a7e5 a7e5 9999 4422 2424 324c 1998 07e0 0180",
  Fire: "0100 0180 03c0 03c4 27e4 37ec 3ff8 7ff8 7efc 7e7e 7c7e 783e 383c 1db8 0ff0 03c0",
  Water:
    "0000 01f0 03fc 07fe 0f83 1f10 1e78 3c20 3e00 7f04 7fcf f3fe cffc 3ff0 0780 0000",
  Mist: "0000 0000 0700 1fc6 39fc 0070 0000 03c0 0ff8 783e 0000 1e00 3f06 03fc 0070 0000",
  Flower:
    "0000 0660 0ff0 0ff0 66e6 f7ef ff7f 7dbE 7dbE ff7f f7ef 66e6 0ff0 0ff0 0660 0000",
  Moon: "0000 03e0 0fc0 1f00 3e08 3c1c 7c3e 7c1c 7c08 7e00 3f02 3ffe 1ffc 0ff8 03e0 0000",
  Sun: "0180 0180 2184 13c8 0ff0 1ff8 3ffc ffff ffff 3ffc 1ff8 0ff0 13c8 2184 0180 0180",
  Thunder:
    "0000 03fc 07f8 0ff0 1fe0 1fc0 3ff8 7ff8 07f0 07e0 0fc0 0f80 1e00 1c00 1800 1000",
  Wind: "0000 00e0 0190 0010 7ff0 3fe0 0000 fffc 7ffe 0006 0fe6 1ff4 0030 0170 00e0 0000",
};
function draw(rows: string) {
  const bits = rows.split(" ").map((row) => parseInt(row, 16));
  const on = (x: number, y: number) =>
    x >= 0 && x < 16 && bits[y] & (0x8000 >> x);
  const paths = ["", "", "", ""];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      if (!on(x, y)) continue;
      const shade = !on(x, y - 1)
        ? 0
        : !on(x, y + 1)
          ? 3
          : !on(x - 1, y) || x + y < 11
            ? 1
            : 2;
      paths[shade] += "M" + x + " " + y + "h1v1h-1Z";
    }
  return paths;
}
const tiles = Object.fromEntries(
  Object.entries(sprites).map(([k, s]) => [k, draw(s)]),
);
export default function Sprite({ kind }: { kind: ElementStyle }) {
  return (
    <g shapeRendering="crispEdges">
      {tiles[kind].map((d, i) => (
        <path
          key={i}
          d={d}
          fill={
            ["var(--gleam)", "var(--bright)", "currentColor", "var(--shade)"][i]
          }
        />
      ))}
    </g>
  );
}

// A five-row bitmap alphabet keeps animated counts on the sprite grid.
const digits = [
  "75557",
  "26227",
  "71747",
  "71717",
  "55711",
  "74717",
  "74757",
  "71111",
  "75757",
  "75717",
];
export function PixelDigit({ digit }: { digit: string }) {
  const d = digits[Number(digit)]
    .split("")
    .map((row, y) =>
      [4, 2, 1]
        .map((bit, x) =>
          Number(row) & bit ? "M" + x + " " + y + "h1v1h-1Z" : "",
        )
        .join(""),
    )
    .join("");
  return (
    <svg
      aria-hidden
      viewBox="0 0 3 5"
      width="12"
      height="20"
      shapeRendering="crispEdges"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

// Keep each observation, then walk intermediate points on a five-unit grid.
export function pixelTrace(points: number[], smooth: boolean) {
  const snap = (v: number) => Math.round(v / 5) * 5;
  if (points.length === 1) return "M500 " + snap(points[0]);
  const spacing = 1000 / (points.length - 1);
  let path = "M0 " + snap(points[0]);
  const steps = Math.max(1, Math.round(spacing / 5));
  for (let i = 1; i < points.length; i++) {
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      const weight = smooth ? t * t * (3 - 2 * t) : t;
      const y = points[i - 1] + (points[i] - points[i - 1]) * weight;
      path += "H" + Math.round((i - 1 + t) * spacing) + "V" + snap(y);
    }
  }
  return path;
}

// Group the cells of each weekday into one path to preserve slice tooltips.
export function pixelPie(sums: number[]) {
  const total = sums.reduce((a, b) => a + b, 0);
  const paths = sums.map(() => "");
  for (let y = -96; y <= 96; y += 8)
    for (let x = -96; x <= 96; x += 8) {
      if (x * x + y * y > 10000) continue;
      let angle = ((Math.atan2(y, x) / (2 * Math.PI) + 1) % 1) * total;
      for (let i = 0; i < sums.length; i++) {
        if (angle < sums[i]) {
          paths[i] += "M" + (x - 4) + " " + (y - 4) + "h8v8h-8Z";
          break;
        }
        angle -= sums[i];
      }
    }
  return paths;
}
