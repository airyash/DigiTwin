"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { MemoryCategory, Workspace } from "@/lib/types";
const categories: MemoryCategory[] = ["experience", "goal", "project", "interest", "preference", "decision", "fact", "value"];
export function AddMemoryDialog({ onClose, onSaved }: { onClose: () => void; onSaved: (workspace: Workspace) => void }) {
  const [title, setTitle] = useState(""); const [content, setContent] = useState(""); const [category, setCategory] = useState<MemoryCategory>("experience"); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  useEffect(() => { const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); }; window.addEventListener("keydown", closeOnEscape); return () => window.removeEventListener("keydown", closeOnEscape); }, [onClose]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    const response = await fetch("/api/memories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, content, category }) });
    const data = await response.json(); setSaving(false);
    if (!response.ok) return setError(data.error || "Could not save this memory."); onSaved(data.workspace); onClose();
  }
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="add-memory-title"><div className="modal-heading"><div><span className="eyebrow">New source</span><h2 id="add-memory-title">Add something worth remembering.</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
    <form onSubmit={submit}><label className="field-label" htmlFor="memory-title">Title</label><input id="memory-title" autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A project, realization, or experience" required maxLength={160} />
      <div className="field-row"><label className="field-label" htmlFor="memory-category">Category</label><span className="field-hint">Explicit and confirmed by you</span></div><select id="memory-category" value={category} onChange={(event) => setCategory(event.target.value as MemoryCategory)}>{categories.map((item) => <option key={item} value={item}>{item.replace("_", " ")}</option>)}</select>
      <label className="field-label" htmlFor="memory-content">Memory</label><textarea id="memory-content" className="memory-textarea" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write in your own words. Your twin will cite this exact source." required maxLength={50000} />
      {error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button className="button-primary" disabled={saving}>{saving ? "Saving…" : "Save memory"}</button></div></form></section></div>;
}
