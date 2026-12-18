import { describe, expect, it } from "vitest";
import { retrieveMemories } from "@/lib/server/retrieval";
import type { Memory } from "@/lib/types";

const memories: Memory[] = [
  { id: "1", content: "I am building an open-source research assistant.", category: "project", origin: "user_authored", verification: "confirmed", sourceId: "s1", sourceTitle: "Project note", createdAt: "2026-01-01T00:00:00Z" },
  { id: "2", content: "My goal is to become a stronger technical writer.", category: "goal", origin: "user_authored", verification: "confirmed", sourceId: "s2", sourceTitle: "Twin foundation", createdAt: "2026-01-02T00:00:00Z" },
];

describe("retrieveMemories", () => {
  it("ranks relevant explicit memories", () => {
    const result = retrieveMemories("What is my writing goal?", memories);
    expect(result[0].memoryId).toBe("2");
    expect(result[0].sourceTitle).toBe("Twin foundation");
  });
  it("returns recent evidence for broad profile questions", () => {
    expect(retrieveMemories("What do you know about me?", memories)).toHaveLength(2);
  });
  it("does not invent evidence for unrelated queries", () => {
    expect(retrieveMemories("quantum baking", memories)).toHaveLength(0);
  });
});
