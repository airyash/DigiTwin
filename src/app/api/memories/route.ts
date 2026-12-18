import { NextResponse } from "next/server";
import { z } from "zod";
import { updateWorkspace } from "@/lib/server/store";
import type { Memory, Source } from "@/lib/types";
const schema = z.object({ title: z.string().trim().min(1).max(160), content: z.string().trim().min(1).max(50000), category: z.enum(["fact", "preference", "experience", "goal", "decision", "project", "interest", "value"]) });
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "A title, category, and note are required." }, { status: 400 });
  const now = new Date().toISOString();
  const source: Source = { id: crypto.randomUUID(), type: "note", ...parsed.data, createdAt: now };
  const memory: Memory = { id: crypto.randomUUID(), content: parsed.data.content, category: parsed.data.category, origin: "user_authored", verification: "confirmed", sourceId: source.id, sourceTitle: source.title, createdAt: now };
  const workspace = await updateWorkspace((current) => ({ ...current, sources: [source, ...current.sources], memories: [memory, ...current.memories] }));
  return NextResponse.json({ memory, workspace }, { status: 201 });
}
