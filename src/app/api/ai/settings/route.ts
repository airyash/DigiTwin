import { NextResponse } from "next/server";
import { z } from "zod";
import { getAIStatus, providerDefaults, testCloudConnection } from "@/lib/server/ai";
import { deleteCredential, getCredential, hasCredential, saveCredential } from "@/lib/server/credentials";
import { getWorkspace, updateWorkspace } from "@/lib/server/store";

export const dynamic = "force-dynamic";

const schema = z.object({
  provider: z.enum(["local", "openrouter", "groq", "later"]),
  model: z.string().trim().min(1).max(160).regex(/^[\w./:+-]+$/),
  apiKey: z.string().trim().max(500).optional(),
  test: z.boolean().default(true),
});

export async function GET() {
  const workspace = await getWorkspace();
  return NextResponse.json({
    configuration: workspace.ai,
    status: await getAIStatus(workspace.ai),
    defaults: providerDefaults,
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Choose a provider and enter a valid model ID." }, { status: 400 });
  const { provider, model, apiKey, test } = parsed.data;
  try {
    if (provider === "openrouter" || provider === "groq") {
      const credential = apiKey || await getCredential(provider);
      if (!credential) return NextResponse.json({ error: `Enter your ${provider === "groq" ? "Groq" : "OpenRouter"} API key.` }, { status: 400 });
      if (test) await testCloudConnection(provider, model, credential);
      if (apiKey) await saveCredential(provider, apiKey);
    }
    const workspace = await updateWorkspace((current) => ({ ...current, ai: { provider, model } }));
    return NextResponse.json({ configuration: workspace.ai, status: await getAIStatus(workspace.ai), defaults: providerDefaults });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save the AI configuration." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const provider = new URL(request.url).searchParams.get("provider");
  if (provider !== "openrouter" && provider !== "groq") return NextResponse.json({ error: "Unknown cloud provider." }, { status: 400 });
  await deleteCredential(provider);
  const workspace = await getWorkspace();
  if (workspace.ai.provider === provider) {
    await updateWorkspace((current) => ({ ...current, ai: { provider: "later", model: "" } }));
  }
  return NextResponse.json({ deleted: true, hasKey: await hasCredential(provider) });
}
