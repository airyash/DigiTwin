import { NextResponse } from "next/server";
import { getWorkspace, resetWorkspace } from "@/lib/server/store";
import { deleteAllCredentials } from "@/lib/server/credentials";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getWorkspace(), { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE() {
  await deleteAllCredentials();
  return NextResponse.json(await resetWorkspace());
}
