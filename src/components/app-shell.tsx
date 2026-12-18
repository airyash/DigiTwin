"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BrainCircuit, Database, GitBranch, Home, Menu, MessageCircle, Settings, UserRound, X } from "lucide-react";
const navigation = [{ href: "/", label: "Home", icon: Home }, { href: "/chat", label: "Twin chat", icon: MessageCircle }, { href: "/memories", label: "Memory vault", icon: Database }, { href: "/profile", label: "Personality", icon: UserRound }, { href: "/settings", label: "Settings", icon: Settings }];
type Health = { available: boolean; model: string; modelInstalled: boolean };
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname(); const [open, setOpen] = useState(false); const [health, setHealth] = useState<Health | null>(null);
  useEffect(() => { fetch("/api/health").then((response) => response.json()).then(setHealth).catch(() => setHealth({ available: false, model: "", modelInstalled: false })); }, []);
  return <div className="app-frame">
    {open && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? "is-open" : ""}`}>
      <div className="brand-row"><Link href="/" className="brand" aria-label="DigiTwin home"><span className="brand-mark"><BrainCircuit size={18} strokeWidth={1.5} /></span><span>DIGITWIN</span></Link><button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <div className="workspace-label">Personal workspace <span>01</span></div>
      <nav className="main-nav" aria-label="Main navigation">{navigation.map(({ href, label, icon: Icon }) => { const active = pathname === href; return <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.5} /><span>{label}</span>{active && <span className="active-node" />}</Link>; })}</nav>
      <div className="sidebar-bottom"><div className="local-status"><div className="status-line"><span className={`status-dot ${health?.available ? "online" : ""}`} />{health?.available ? "Local model online" : "Local model offline"}</div><p>{health?.available ? health.model : "Notes and memories still work."}</p></div><a className="source-link" href="https://github.com/airyash/DigiTwin" target="_blank" rel="noreferrer"><GitBranch size={15} /> Open-source project <span>↗</span></a></div>
    </aside>
    <div className="main-column"><header className="mobile-header"><button className="icon-button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button><Link href="/" className="brand"><BrainCircuit size={17} /> DIGITWIN</Link><span className={`status-dot ${health?.available ? "online" : ""}`} /></header><main className="main-content">{children}</main></div>
  </div>;
}
