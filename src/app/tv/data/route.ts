import { getTvData } from "@/lib/tv";

/** Fresh slides for the TVs, checked every few minutes. */
export async function GET() {
  const data = await getTvData();
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
}
