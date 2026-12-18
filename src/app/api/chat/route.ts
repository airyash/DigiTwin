import { NextResponse } from "next/server";
import { z } from "zod";
import { askOllama } from "@/lib/server/ollama";
import { retrieveMemories } from "@/lib/server/retrieval";
import { getWorkspace, updateWorkspace } from "@/lib/server/store";
import type { ChatMessage } from "@/lib/types";
const schema = z.object({ message: z.string().trim().min(1).max(12000) });
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Write a message before sending." }, { status: 400 });
  const current = await getWorkspace(); const citations = retrieveMemories(parsed.data.message, current.memories);
  const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content: parsed.data.message, citations: [], createdAt: new Date().toISOString() };
  await updateWorkspace((workspace) => ({ ...workspace, messages: [...workspace.messages, userMessage] }));
  try {
    const content = await askOllama(parsed.data.message, citations, current.messages);
    const assistantMessage: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content, citations, createdAt: new Date().toISOString() };
    await updateWorkspace((workspace) => ({ ...workspace, messages: [...workspace.messages, assistantMessage] }));
    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    return NextResponse.json({ error: "Your local model could not answer. Start Ollama and install the configured model, then try again.", detail: error instanceof Error ? error.message : "Unknown model error", retrievedMemories: citations.length }, { status: 503 });
  }
}
