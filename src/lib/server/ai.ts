import type { AIConfiguration, AIProvider, Citation } from "@/lib/types";
import { getCredential, hasCredential } from "./credentials";
import { askOllama, getOllamaHealth, systemPrompt } from "./ollama";

export const providerDefaults: Record<Exclude<AIProvider, "later">, string> = {
  local: process.env.OLLAMA_MODEL || "gpt-oss:20b",
  openrouter: "openai/gpt-oss-120b",
  groq: "openai/gpt-oss-120b",
};

export const providerNames: Record<AIProvider, string> = {
  local: "Ollama",
  openrouter: "OpenRouter",
  groq: "Groq",
  later: "AI not configured",
};

const endpoints = {
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions",
};

export async function getAIStatus(configuration: AIConfiguration) {
  const { provider, model } = configuration;
  if (provider === "later") {
    return { provider, providerName: providerNames[provider], model: "", available: false, configured: false, modelInstalled: false, hasKey: false, models: [] as string[] };
  }
  if (provider === "local") {
    const health = await getOllamaHealth(model);
    return { provider, providerName: providerNames[provider], ...health, configured: health.available && health.modelInstalled, hasKey: false };
  }
  const keyStored = await hasCredential(provider);
  return { provider, providerName: providerNames[provider], model, available: keyStored, configured: keyStored, modelInstalled: true, hasKey: keyStored, models: [] as string[] };
}

export async function askAI(
  configuration: AIConfiguration,
  question: string,
  context: Citation[],
  history: { role: string; content: string }[],
) {
  if (configuration.provider === "later") throw new Error("AI has not been configured yet.");
  if (configuration.provider === "local") {
    return askOllama(question, context, history, configuration.model);
  }
  const provider = configuration.provider;
  const apiKey = await getCredential(provider);
  if (!apiKey) throw new Error(`Add your ${providerNames[provider]} API key in Settings.`);

  const response = await fetch(endpoints[provider], {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...(provider === "openrouter" ? { "HTTP-Referer": "https://github.com/airyash/DigiTwin", "X-Title": "DigiTwin" } : {}),
    },
    body: JSON.stringify({
      model: configuration.model,
      messages: [
        { role: "system", content: systemPrompt(context) },
        ...history.slice(-8).map((message) => ({ role: message.role, content: message.content })),
        { role: "user", content: question },
      ],
      temperature: 0.2,
      reasoning_effort: "medium",
      stream: false,
    }),
    signal: AbortSignal.timeout(180000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`${providerNames[provider]} request failed with status ${response.status}.`);
  const data = await response.json() as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error(`${providerNames[provider]} returned an empty response.`);
  return content;
}

export async function testCloudConnection(provider: "openrouter" | "groq", model: string, apiKey: string) {
  const response = await fetch(endpoints[provider], {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...(provider === "openrouter" ? { "HTTP-Referer": "https://github.com/airyash/DigiTwin", "X-Title": "DigiTwin" } : {}),
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: "Reply with exactly OK." }],
      max_tokens: 8,
      reasoning_effort: "low",
      stream: false,
    }),
    signal: AbortSignal.timeout(30000),
    cache: "no-store",
  });
  if (!response.ok) {
    const messages: Record<number, string> = {
      400: "The provider rejected this model or request. Check the exact model ID.",
      401: "The API key was rejected. Check it and try again.",
      402: "The provider requires credits or a funded account.",
      403: "The API key does not have permission for this request.",
      404: "The model was not found. Check the exact model ID.",
      429: "The provider rate limit was reached. Try again shortly.",
    };
    throw new Error(messages[response.status] || `The provider returned status ${response.status}.`);
  }
}
