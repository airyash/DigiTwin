import type { Citation } from "@/lib/types";

const baseUrl = () => (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
export const defaultModel = () => process.env.OLLAMA_MODEL || "gpt-oss:20b";

export async function getOllamaHealth(model = defaultModel()) {
  try {
    const response = await fetch(`${baseUrl()}/api/tags`, { signal: AbortSignal.timeout(1800), cache: "no-store" });
    if (!response.ok) throw new Error("Ollama returned an error");
    const data = (await response.json()) as { models?: { name: string }[] };
    const models = data.models?.map((model) => model.name) ?? [];
    return { available: true, model, modelInstalled: models.includes(model), models };
  } catch {
    return { available: false, model, modelInstalled: false, models: [] as string[] };
  }
}

export async function askOllama(
  question: string,
  context: Citation[],
  history: { role: string; content: string }[],
  model = defaultModel(),
) {
  const response = await fetch(`${baseUrl()}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      think: "medium",
      options: { temperature: 0.2 },
      messages: [
        { role: "system", content: systemPrompt(context) },
        ...history.slice(-8).map((message) => ({ role: message.role, content: message.content })),
        { role: "user", content: question },
      ],
    }),
    signal: AbortSignal.timeout(180000),
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Ollama request failed with status ${response.status}.`);
  const data = (await response.json()) as { message?: { content?: string } };
  const content = data.message?.content?.trim();
  if (!content) throw new Error("Ollama returned an empty response.");
  return content;
}

export function systemPrompt(context: Citation[]) {
  const evidence = context.length
    ? context.map((citation, index) => `[${index + 1}] ${citation.excerpt}\nSource: ${citation.sourceTitle}`).join("\n\n")
    : "No personal memories were retrieved.";
  return `You are DigiTwin, a reflective personal AI. Use only the supplied personal evidence for claims about the user. Never invent memories, traits, or preferences. Distinguish explicit statements from interpretation. If evidence is insufficient, say so plainly. Do not predict the user's future. Refer to supporting evidence with markers like [1] where relevant.\n\nPERSONAL EVIDENCE:\n${evidence}`;
}
