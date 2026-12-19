import { NextResponse } from "next/server";
import { getAIStatus } from "@/lib/server/ai";
import { getWorkspace } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const workspace = await getWorkspace();
  return NextResponse.json(await getAIStatus(workspace.ai), { headers: { "Cache-Control": "no-store" } });
}
