import { NextResponse } from "next/server";
import { z } from "zod";
import { askAI } from "@/lib/server/ai";
import { retrieveMemories } from "@/lib/server/retrieval";
import { getWorkspace, updateWorkspace } from "@/lib/server/store";
import type { ChatMessage } from "@/lib/types";

const schema = z.object({ message: z.string().trim().min(1).max(12000) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Write a message before sending." }, { status: 400 });

  const current = await getWorkspace();
  const citations = retrieveMemories(parsed.data.message, current.memories);
  const userMessage: ChatMessage = {
    id: crypto.randomUUID(), role: "user", content: parsed.data.message, citations: [], createdAt: new Date().toISOString(),
  };
  await updateWorkspace((workspace) => ({ ...workspace, messages: [...workspace.messages, userMessage] }));

  try {
    const content = await askAI(current.ai, parsed.data.message, citations, current.messages);
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(), role: "assistant", content, citations, createdAt: new Date().toISOString(),
    };
    await updateWorkspace((workspace) => ({ ...workspace, messages: [...workspace.messages, assistantMessage] }));
    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    const offlineMessage = current.ai.provider === "local"
      ? "Local AI is unavailable. Start Ollama and install the configured model, then try again."
      : current.ai.provider === "later"
        ? "AI is not configured yet. Choose local AI, OpenRouter, or Groq in Settings."
        : "The configured cloud provider could not answer. Check the model, API key, and provider balance.";
    return NextResponse.json({
      error: offlineMessage,
      detail: error instanceof Error ? error.message : "Unknown model error",
      provider: current.ai.provider,
      retrievedMemories: citations.length,
    }, { status: 503 });
  }
}
