import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { basename } from "node:path";
export const dynamic = "force-dynamic";
export async function GET() {
  const paths: string[] = JSON.parse(process.env.GRAPH_REPOS || '["."]');
  return Response.json(
    await Promise.all(
      paths.map(async (path) => {
        const name = basename(path === "." ? process.cwd() : path);
        try {
          const { stdout } = await promisify(execFile)(
            "git",
            [
              "-C",
              path,
              "log",
              "--since-as-filter=367 days ago",
              "--format=%ct",
            ],
            { timeout: 10000, maxBuffer: 16000000 },
          );
          const counts: Record<string, number> = {};
          for (const stamp of stdout.trim().split("\n").filter(Boolean)) {
            const day = new Date(Number(stamp) * 1000)
              .toISOString()
              .slice(0, 10);
            counts[day] = (counts[day] || 0) + 1;
          }
          return { name, counts };
        } catch {
          return { name, error: true };
        }
      }),
    ),
    { headers: { "Cache-Control": "no-store" } },
  );
}
