import { getWorkspace } from "@/lib/server/store";
export const dynamic = "force-dynamic";
export async function GET() {
  const workspace = await getWorkspace();
  return new Response(JSON.stringify(workspace, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="digitwin-export-${new Date().toISOString().slice(0, 10)}.json"`, "Cache-Control": "no-store" } });
}
