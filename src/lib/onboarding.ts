import type { MemoryCategory } from "./types";

export type OnboardingQuestion = { id: string; label: string; description: string; placeholder: string; category: MemoryCategory; required?: boolean; kind?: "text" | "textarea" | "select"; options?: string[] };

export const onboardingSteps: { title: string; eyebrow: string; questions: OnboardingQuestion[] }[] = [
  { title: "Start with the present.", eyebrow: "Foundation", questions: [
    { id: "name", label: "What should your twin call you?", description: "This is only used to personalize your workspace.", placeholder: "Your name", category: "fact", required: true },
    { id: "context", label: "What does life look like for you right now?", description: "Work, study, a transition, or anything that defines this chapter.", placeholder: "I’m currently…", category: "experience", kind: "textarea" },
    { id: "interests", label: "What consistently holds your attention?", description: "A few genuine interests are more useful than a long list.", placeholder: "Technology, research, design…", category: "interest", kind: "textarea" },
  ] },
  { title: "Name what matters.", eyebrow: "Direction", questions: [
    { id: "goals", label: "What are you working toward?", description: "Include active goals, not aspirations you feel expected to have.", placeholder: "Over the next year, I want to…", category: "goal", kind: "textarea" },
    { id: "values", label: "What do you refuse to compromise on?", description: "These become important criteria when comparing decisions.", placeholder: "Independence, honesty, time with family…", category: "value", kind: "textarea" },
    { id: "constraints", label: "Are there constraints your twin should consider?", description: "Optional. Time, location, finances, energy, or responsibilities.", placeholder: "I need to consider…", category: "fact", kind: "textarea" },
  ] },
  { title: "Choose how to think together.", eyebrow: "Decision style", questions: [
    { id: "risk", label: "How do you relate to uncertainty?", description: "There is no ideal answer. Choose your usual starting point.", placeholder: "", category: "preference", kind: "select", options: ["I prefer stability and predictable outcomes", "I balance stability with meaningful upside", "I accept uncertainty for significant potential upside"] },
    { id: "decisions", label: "How do you usually move through a difficult decision?", description: "Your twin can complement this process rather than replace it.", placeholder: "", category: "decision", kind: "select", options: ["Research thoroughly before acting", "Run a small experiment and learn", "Discuss it with people I trust", "Listen to my intuition after reflection", "A mix depending on the stakes"] },
    { id: "communication", label: "How should your twin challenge you?", description: "You can change this preference later.", placeholder: "", category: "preference", kind: "select", options: ["Be direct and concise", "Be gentle and supportive", "Be analytical and evidence-focused", "Actively challenge my assumptions"] },
  ] },
];
