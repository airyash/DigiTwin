import { NextResponse } from "next/server";
import { updateWorkspace } from "@/lib/server/store";
export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params; let found = false;
  const workspace = await updateWorkspace((current) => {
    const memory = current.memories.find((item) => item.id === id); if (!memory) return current; found = true;
    return { ...current, memories: current.memories.filter((item) => item.id !== id), sources: current.sources.filter((source) => source.type === "onboarding" || source.id !== memory.sourceId) };
  });
  if (!found) return NextResponse.json({ error: "Memory not found." }, { status: 404 });
  return NextResponse.json(workspace);
}
