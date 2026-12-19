"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Asterisk, RotateCcw, Settings } from "lucide-react";
import type { AIProvider, ChatMessage, Workspace } from "@/lib/types";

type Health = { provider: AIProvider; providerName: string; model: string; available: boolean; configured: boolean; modelInstalled: boolean };
const suggestions = ["What do you know about me?", "What goals am I pursuing?", "What matters most in my decisions?"];

export function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [health, setHealth] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([fetch("/api/workspace").then((response) => response.json()), fetch("/api/health").then((response) => response.json())]).then(([workspace, model]: [Workspace, Health]) => {
      setMessages(workspace.messages); setHealth(model); setLoading(false);
    });
  }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, sending]);

  async function send(value = input) {
    const content = value.trim();
    if (!content || sending || loading) return;
    setError(""); setInput(""); setSending(true);
    const userMessage: ChatMessage = { id: "local-pending", role: "user", content, citations: [], createdAt: "" };
    setMessages((current) => [...current, userMessage]);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: content }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error || "The configured model could not answer."); return; }
      setMessages((current) => [...current, data.message]);
    } catch {
      setError("Could not reach the DigiTwin server. Check the application and try again.");
    } finally { setSending(false); }
  }

  const isLocal = !health || health.provider === "local";
  const errorTitle = health?.provider === "later" ? "AI is not configured" : isLocal ? "Local AI is unavailable" : `${health?.providerName || "Cloud AI"} is unavailable`;

  return <div className="chat-layout"><header className="chat-header"><div><span className="eyebrow">A second look at your own words</span><h1>Twin chat</h1></div><Link href="/settings" className="model-chip" aria-label="Open AI settings"><span className={`status-dot ${health?.configured ? "online" : ""}`} />{health?.model || "Set up AI"}<Settings size={13} /></Link></header>
    <div className="chat-scroll">
      {!loading && messages.length === 0 && <div className="chat-empty"><div className="chat-symbol"><Asterisk size={34} strokeWidth={1.2} /></div><span className="eyebrow">Reflection, not prediction</span><h2>What would you like<br /><em>to think through?</em></h2><p>Your twin retrieves relevant memories before responding. Personal claims come with their supporting sources.</p><div className="suggestion-list">{suggestions.map((suggestion, index) => <button key={suggestion} onClick={() => send(suggestion)} disabled={loading || sending}><span>0{index + 1}</span>{suggestion}<ArrowUp size={14} /></button>)}</div></div>}
      <div className="message-list">{messages.map((message) => <article className={`message ${message.role}`} key={message.id}><span className="message-role">{message.role === "assistant" ? "DIGITWIN / REFLECTION" : "YOU / SOURCE"}</span><p>{message.content}</p>{message.citations.length > 0 && <details className="citations"><summary>{message.citations.length} supporting {message.citations.length === 1 ? "memory" : "memories"}</summary><div>{message.citations.map((citation, index) => <blockquote key={citation.memoryId}><span>[{index + 1}] {citation.sourceTitle}</span>{citation.excerpt}</blockquote>)}</div></details>}</article>)}{sending && <div className="message assistant"><span className="message-role">DIGITWIN / REFLECTION</span><div className="thinking"><span /><span /><span /> Retrieving and reflecting</div></div>}</div>
      {error && <div className="chat-error" role="alert"><RotateCcw size={18} /><div><strong>{errorTitle}</strong><p>{error}</p>{isLocal && <><code>ollama serve</code><code>ollama pull {health?.model || "gpt-oss:20b"}</code></>}<Link href="/settings" className="text-link">Open AI settings</Link></div></div>}
      <div ref={bottomRef} />
    </div>
    <div className="composer-wrap"><div className="composer"><textarea aria-label="Message your twin" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder="Ask about your memories, goals, or thinking…" rows={1} /><button className="send-button" aria-label="Send message" disabled={loading || !input.trim() || sending} onClick={() => send()}><ArrowUp size={18} /></button></div><p>{health?.providerName || "Ollama"} · Evidence before interpretation · No future predictions</p></div>
  </div>;
}
