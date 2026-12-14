import Gallery from "./Gallery";
export const metadata = { title: "Animation gallery · devGraph" };
export default async function Examples({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <Gallery
      chart={String(params.chart ?? "Fire")}
      effect={String(params.effect ?? "All")}
      variant={String(params.variant ?? "HD")}
    />
  );
}
