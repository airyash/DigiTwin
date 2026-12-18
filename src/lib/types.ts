export type MemoryCategory = "fact" | "preference" | "experience" | "goal" | "decision" | "project" | "interest" | "value";

export type Memory = {
  id: string;
  content: string;
  category: MemoryCategory;
  origin: "user_authored";
  verification: "confirmed";
  sourceId: string;
  sourceTitle: string;
  createdAt: string;
};

export type Source = { id: string; type: "onboarding" | "note"; title: string; content: string; createdAt: string };
export type Citation = { memoryId: string; sourceId: string; sourceTitle: string; excerpt: string };
export type ChatMessage = { id: string; role: "user" | "assistant"; content: string; citations: Citation[]; createdAt: string };
export type Workspace = { profileName: string; onboardingCompleted: boolean; sources: Source[]; memories: Memory[]; messages: ChatMessage[]; updatedAt: string };

export const emptyWorkspace: Workspace = { profileName: "", onboardingCompleted: false, sources: [], memories: [], messages: [], updatedAt: new Date().toISOString() };
