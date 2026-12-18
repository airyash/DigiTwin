import { NextResponse } from "next/server";
import { z } from "zod";
import { onboardingSteps } from "@/lib/onboarding";
import { updateWorkspace } from "@/lib/server/store";
import type { Memory, Source } from "@/lib/types";
const schema = z.object({ answers: z.array(z.object({ id: z.string(), value: z.string().max(8000) })).max(30) });
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please review your answers." }, { status: 400 });
  const questions = onboardingSteps.flatMap((step) => step.questions);
  const answers = parsed.data.answers.map((answer) => ({ ...answer, value: answer.value.trim(), question: questions.find((item) => item.id === answer.id) })).filter((answer) => answer.value && answer.question);
  const name = answers.find((answer) => answer.id === "name")?.value;
  if (!name) return NextResponse.json({ error: "Your name is required." }, { status: 400 });
  const now = new Date().toISOString(); const sourceId = crypto.randomUUID();
  const source: Source = { id: sourceId, type: "onboarding", title: "Twin foundation", content: answers.map((answer) => `${answer.question!.label}\n${answer.value}`).join("\n\n"), createdAt: now };
  const memories: Memory[] = answers.filter((answer) => answer.id !== "name").map((answer) => ({ id: crypto.randomUUID(), content: `${answer.question!.label} ${answer.value}`, category: answer.question!.category, origin: "user_authored", verification: "confirmed", sourceId, sourceTitle: source.title, createdAt: now }));
  const workspace = await updateWorkspace((current) => {
    const previousSourceIds = new Set(current.sources.filter((item) => item.type === "onboarding").map((item) => item.id));
    return { ...current, profileName: name, onboardingCompleted: true, sources: [...current.sources.filter((item) => item.type !== "onboarding"), source], memories: [...current.memories.filter((item) => !previousSourceIds.has(item.sourceId)), ...memories] };
  });
  return NextResponse.json(workspace, { status: 201 });
}
