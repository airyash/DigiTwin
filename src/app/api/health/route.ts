import { NextResponse } from "next/server";
import { getOllamaHealth } from "@/lib/server/ollama";
export const dynamic = "force-dynamic";
export async function GET() { return NextResponse.json(await getOllamaHealth(), { headers: { "Cache-Control": "no-store" } }); }
