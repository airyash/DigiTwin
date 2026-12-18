import type { Citation, Memory } from "@/lib/types";

const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "do", "for", "from", "how",
  "i", "in", "is", "it", "me", "my", "of", "on", "or", "that", "the", "to",
  "what", "when", "where", "which", "who", "with", "you", "your", "about", "know", "remember", "tell",
]);

export function tokenize(value: string) { return value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []; }

export function retrieveMemories(query: string, memories: Memory[], limit = 5): Citation[] {
  const terms = tokenize(query).filter((term) => term.length > 2 && !stopWords.has(term));
  const ranked = memories.map((memory) => {
    const content = memory.content.toLowerCase();
    const score = terms.reduce((total, term) => total + Math.min(content.split(term).length - 1, 3), 0);
    return { memory, score };
  }).filter(({ score }) => terms.length === 0 || score > 0)
    .sort((a, b) => b.score - a.score || b.memory.createdAt.localeCompare(a.memory.createdAt)).slice(0, limit);
  return ranked.map(({ memory }) => ({ memoryId: memory.id, sourceId: memory.sourceId, sourceTitle: memory.sourceTitle, excerpt: memory.content }));
}
