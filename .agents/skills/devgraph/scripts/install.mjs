import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const [target, checkout] = process.argv.slice(2);
if (!target)
  throw new Error("Usage: node install.mjs destination [devGraph-checkout]");
const bundled = fileURLToPath(new URL("../assets/", import.meta.url));
const source = checkout
  ? resolve(checkout, "app")
  : existsSync(join(bundled, "DevGraph.tsx"))
    ? bundled
    : fileURLToPath(new URL("../../../../app/", import.meta.url));
const names = [
  "DevGraph.tsx",
  "TreeSelect.tsx",
  "registry.ts",
  "Elements.tsx",
  "Sprites.tsx",
  "graph.css",
  "PaperMono-Variable.woff2",
  "PaperMono-OFL.txt",
  "DPPL-1.0.txt",
];
const pending = [];
for (const name of names) {
  const bytes = await readFile(
    name === "DPPL-1.0.txt"
      ? join(source, source === bundled ? "." : "..", "LICENSE")
      : join(source, name),
  );
  const path = resolve(target, name);
  if (!existsSync(path)) pending.push({ path, bytes });
  else if (!bytes.equals(await readFile(path)))
    throw new Error("Review existing changes in " + path);
}
await mkdir(target, { recursive: true });
for (const { path, bytes } of pending)
  await writeFile(path, bytes, { flag: "wx" });
console.log("Copied", pending.length, "files to", resolve(target));
