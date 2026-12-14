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
      initialDays={Number(params.days)}
      initialFont={String(params.font ?? "")}
      initialColor={String(params.color ?? "")}
      chart={String(params.chart ?? "Fire")}
      effect={String(params.effect ?? params.chart ?? "Fire")}
      variant={String(params.variant ?? "HD")}
    />
  );
}
