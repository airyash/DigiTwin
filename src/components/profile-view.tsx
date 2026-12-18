"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { Workspace } from "@/lib/types";
export function ProfileView() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null); useEffect(() => { fetch("/api/workspace").then((response) => response.json()).then(setWorkspace); }, []);
  const foundation = workspace?.memories.filter((memory) => memory.sourceTitle === "Twin foundation") ?? [];
  return <div className="page-container profile-page"><div className="page-title-row"><div><span className="eyebrow">Evidence-backed identity</span><h1>{workspace?.profileName ? `${workspace.profileName}’s foundation` : "Your foundation"}</h1><p>A working profile built from what you say—not a personality score.</p></div><Link className="button-secondary" href="/onboarding">Update answers <ArrowRight size={15} /></Link></div>
    <div className="profile-principle"><CheckCircle2 size={20} /><div><strong>Explicit means explicit.</strong><p>These entries are your confirmed onboarding answers. AI-generated hypotheses will appear separately and require review.</p></div></div>
    {!workspace ? <div className="page-loading"><span className="loading-line" /></div> : foundation.length ? <div className="profile-list">{foundation.map((memory, index) => <article className="profile-item" key={memory.id}><span className="profile-index">{String(index + 1).padStart(2, "0")}</span><div><span className="memory-category">{memory.category}</span><p>{memory.content}</p><div className="evidence-line"><span className="status-dot online" /> Source: Twin foundation <span>·</span> Confirmed</div></div></article>)}</div> : <div className="empty-state"><span className="eyebrow">No foundation yet</span><h2>Begin with a few honest answers.</h2><p>Your goals, values, and decision preferences will give future analyses a transparent starting point.</p><Link className="button-primary" href="/onboarding">Build your foundation <ArrowRight size={16} /></Link></div>}</div>;
}
