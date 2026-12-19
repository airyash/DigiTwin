"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle, Plus } from "lucide-react";
import type { Workspace } from "@/lib/types";

export function HomeView() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  useEffect(() => { fetch("/api/workspace").then((response) => response.json()).then(setWorkspace); }, []);

  if (!workspace) return <div className="page-loading"><span className="loading-line" /><span className="loading-line short" /></div>;
  const goals = workspace.memories.filter((memory) => memory.category === "goal").slice(0, 3);
  const recent = workspace.memories.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const featured = recent[0];

  return <div className="home-view">
    <section className="home-hero">
      <div className="hero-copy"><span className="eyebrow">A personal intelligence, in your own words</span>
        <h1>{workspace.onboardingCompleted ? <>Your mind.<br /><em>Made legible,</em><br />{workspace.profileName}.</> : <>Not another you.<br /><em>A clearer way</em><br />to know yourself.</>}</h1>
        <p>{workspace.onboardingCompleted ? "A living archive of what you have chosen to share. Return to your words, notice what has changed, and keep every interpretation open to correction." : "DigiTwin connects your memories, goals, and values without turning your inner life into a score. Every reflection leads back to something you actually said."}</p>
        <div className="hero-actions"><Link className="button-primary" href={workspace.onboardingCompleted ? "/chat" : "/onboarding"}>{workspace.onboardingCompleted ? "Reflect with your twin" : "Write your foundation"}<ArrowRight size={16} /></Link><Link className="button-secondary" href={workspace.onboardingCompleted ? "/memories?new=1" : "/memories"}><Plus size={16} /> Add a memory</Link></div>
      </div>
      <aside className="archive-specimen">
        <div className="specimen-top"><span>FROM YOUR ARCHIVE</span><span>{featured ? "LATEST ENTRY" : "PAGE 001"}</span></div>
        <div className="specimen-body">{featured ? <><span className="memory-category">{featured.category}</span><blockquote>“{featured.content}”</blockquote><p>{featured.sourceTitle}</p></> : <><span className="specimen-number">01</span><h2>The archive begins<br />with a true sentence.</h2><p>No imported shadow profile.<br />No hidden observations.<br />No invented personality.</p></>}</div>
        <div className="specimen-foot"><span className="handwritten">yours, explicitly</span><svg viewBox="0 0 90 44" fill="none" aria-hidden="true"><path d="M4 33C23 4 43 43 83 9M70 8l14 1-4 13" /></svg></div>
      </aside>
    </section>

    <section className="workspace-strip" aria-label="Workspace overview"><div><span>Confirmed memories</span><strong>{String(workspace.memories.length).padStart(2, "0")}</strong></div><div><span>Source records</span><strong>{String(workspace.sources.length).padStart(2, "0")}</strong></div><div><span>Silent assumptions</span><strong>00</strong></div><div className="strip-note"><p>Nothing enters your profile<br />without a visible source.</p></div></section>

    <div className="home-grid">
      <section className="recent-section"><div className="section-heading"><div><span className="eyebrow">The common place book</span><h2>Recently remembered</h2></div><Link href="/memories" className="text-link">Open the vault <ArrowRight size={14} /></Link></div>
        {recent.length ? <div className="recent-list">{recent.map((memory, index) => <Link href="/memories" className="recent-item" key={memory.id}><span className="recent-index">{String(index + 1).padStart(2, "0")}</span><div><span className="memory-category">{memory.category}</span><p>{memory.content}</p><small>{memory.sourceTitle} · Confirmed by you</small></div><ArrowRight size={15} /></Link>)}</div> : <div className="empty-inline"><span className="empty-glyph">¶</span><div><h3>Your first page is still blank.</h3><p>Add a note or complete onboarding. Nothing is generated behind your back.</p><Link href="/memories?new=1" className="text-link">Write the first entry <ArrowRight size={14} /></Link></div></div>}
      </section>
      <aside className="direction-rail"><div className="section-heading"><div><span className="eyebrow">North stars</span><h2>Current direction</h2></div></div>{goals.length ? goals.map((goal, index) => <div className="goal-item" key={goal.id}><span>0{index + 1}</span><p>{goal.content.replace(/^What are you working toward\? /, "")}</p></div>) : <p className="muted-copy">No goals recorded yet. Your foundation is a good place to begin.</p>}<Link className="chat-prompt" href="/chat"><MessageCircle size={18} /><span>Ask what your twin understands</span><ArrowRight size={15} /></Link></aside>
    </div>
  </div>;
}
