"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Database, GitBranch, Home, Menu, MessageCircle, Settings, UserRound, X } from "lucide-react";
import type { AIProvider } from "@/lib/types";

const navigation = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/chat", label: "Twin chat", icon: MessageCircle },
  { href: "/memories", label: "Memory vault", icon: Database },
  { href: "/profile", label: "Your foundation", icon: UserRound },
  { href: "/settings", label: "Settings", icon: Settings },
];

type Health = { provider: AIProvider; providerName: string; model: string; available: boolean; configured: boolean; modelInstalled: boolean };

export function TwinMark() {
  return <svg className="twin-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="14" cy="18" r="9" /><circle cx="22" cy="18" r="9" /><path d="M18 11v14" /></svg>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    fetch("/api/health").then((response) => response.json()).then(setHealth).catch(() => setHealth(null));
  }, [pathname]);

  return <div className="app-frame">
    {open && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? "is-open" : ""}`}>
      <div className="brand-row"><Link href="/" className="brand" aria-label="DigiTwin home"><span className="brand-mark"><TwinMark /></span><span>DigiTwin<small>Your mind, in evidence</small></span></Link><button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <div className="workspace-label">Personal archive <span>VOL. 01</span></div>
      <nav className="main-nav" aria-label="Main navigation">{navigation.map(({ href, label, icon: Icon }, index) => {
        const active = pathname === href;
        return <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}><span className="nav-index">0{index + 1}</span><Icon size={16} strokeWidth={1.5} /><span>{label}</span>{active && <span className="active-node" />}</Link>;
      })}</nav>
      <div className="sidebar-note"><span>THE PRINCIPLE</span><p>“Nothing about you<br />without your words.”</p></div>
      <div className="sidebar-bottom"><div className="local-status"><div className="status-line"><span className={`status-dot ${health?.configured ? "online" : ""}`} />{health?.configured ? `${health.providerName} connected` : health?.provider === "later" ? "AI setup pending" : "AI not connected"}</div><p>{health?.configured ? health.model : "Your archive still works."}</p></div><a className="source-link" href="https://github.com/airyash/DigiTwin" target="_blank" rel="noreferrer"><GitBranch size={15} /> Open-source project <span>↗</span></a></div>
    </aside>
    <div className="main-column"><header className="mobile-header"><button className="icon-button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button><Link href="/" className="brand"><TwinMark /> DigiTwin</Link><span className={`status-dot ${health?.configured ? "online" : ""}`} /></header><main className="main-content">{children}</main></div>
  </div>;
}
