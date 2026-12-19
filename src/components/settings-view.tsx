"use client";

import { useEffect, useState } from "react";
import { Check, Cloud, Copy, Download, GitBranch, HardDrive, KeyRound, Laptop, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { AIConfiguration, AIProvider } from "@/lib/types";

type Status = {
  provider: AIProvider;
  providerName: string;
  model: string;
  available: boolean;
  configured: boolean;
  modelInstalled: boolean;
  hasKey: boolean;
  models: string[];
};
type SettingsPayload = {
  configuration: AIConfiguration;
  status: Status;
  defaults: Record<Exclude<AIProvider, "later">, string>;
};

const providerOptions: { id: AIProvider; title: string; note: string; icon: typeof Laptop }[] = [
  { id: "local", title: "On this machine", note: "Private inference with Ollama", icon: Laptop },
  { id: "openrouter", title: "OpenRouter", note: "Bring your own API key", icon: Cloud },
  { id: "groq", title: "Groq", note: "Fast hosted inference", icon: Cloud },
  { id: "later", title: "Set up later", note: "Keep using the memory workspace", icon: HardDrive },
];

export function SettingsView() {
  const router = useRouter();
  const [payload, setPayload] = useState<SettingsPayload | null>(null);
  const [provider, setProvider] = useState<AIProvider>("local");
  const [model, setModel] = useState("gpt-oss:20b");
  const [apiKey, setApiKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/ai/settings").then((response) => response.json()).then((data: SettingsPayload) => {
      setPayload(data);
      setProvider(data.configuration.provider);
      setModel(data.configuration.model || data.defaults.local);
    });
  }, []);

  function chooseProvider(next: AIProvider) {
    if (!payload) return;
    setProvider(next);
    setModel(next === "later" ? payload.defaults.local : payload.defaults[next]);
    setApiKey("");
    setError("");
    setNotice("");
  }

  async function saveAI(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/ai/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, model, apiKey: apiKey || undefined, test: true }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save the AI configuration.");
      setPayload((current) => current ? { ...current, configuration: data.configuration, status: data.status } : current);
      setApiKey("");
      setNotice(provider === "local" ? "Ollama settings saved." : provider === "later" ? "You can finish AI setup whenever you are ready." : "Connection tested and settings saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the AI configuration.");
    } finally {
      setSaving(false);
    }
  }

  async function removeKey() {
    if (provider !== "openrouter" && provider !== "groq") return;
    const response = await fetch(`/api/ai/settings?provider=${provider}`, { method: "DELETE" });
    if (response.ok) {
      setNotice("The encrypted API key was deleted. AI is now set up later.");
      setPayload((current) => current ? { ...current, configuration: { provider: "later", model: "" }, status: { ...current.status, provider: "later", providerName: "AI not configured", configured: false, available: false, hasKey: false } } : current);
      setProvider("later");
    }
  }

  async function copySetup() {
    await navigator.clipboard.writeText("npm run setup:ai");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function clearWorkspace() {
    if (!window.confirm("Permanently erase all local sources, memories, chat history, and stored API keys?")) return;
    const response = await fetch("/api/workspace", { method: "DELETE" });
    if (response.ok) { setConfirming(false); router.push("/"); }
  }

  const cloud = provider === "openrouter" || provider === "groq";
  const hasCurrentKey = payload?.configuration.provider === provider && payload.status.hasKey;

  return <div className="page-container settings-page">
    <div className="page-title-row"><div><span className="eyebrow">Your machine. Your rules.</span><h1>Settings</h1><p>Choose where intelligence runs—and see exactly what is stored.</p></div></div>

    <section className="settings-section ai-settings-section">
      <div className="settings-label"><KeyRound size={19} /><div><span className="section-number">01</span><h2>AI connection</h2><p>Switch deliberately. DigiTwin never sends a conversation to another provider on failure.</p></div></div>
      <div className="settings-content">
        <form onSubmit={saveAI}>
          <fieldset className="provider-picker" disabled={!payload}><legend>Where should your twin think?</legend><div className="provider-grid">{providerOptions.map(({ id, title, note, icon: Icon }) => <label className={`provider-option ${provider === id ? "selected" : ""}`} key={id}><input type="radio" name="provider" value={id} checked={provider === id} onChange={() => chooseProvider(id)} /><Icon size={19} strokeWidth={1.5} /><strong>{title}</strong><span>{note}</span><i>{provider === id && <Check size={13} />}</i></label>)}</div></fieldset>

          {provider !== "later" && <div className="provider-fields">
            <label className="field-label" htmlFor="ai-model">Model ID</label>
            <input id="ai-model" value={model} onChange={(event) => setModel(event.target.value)} required spellCheck={false} />
            <p className="field-description">{provider === "local" ? "gpt-oss:20b is the practical default. Use gpt-oss:120b only on high-memory workstations." : "The recommended starting point is openai/gpt-oss-120b. You can enter another model supported by your provider."}</p>
            {cloud && <><label className="field-label" htmlFor="api-key">{hasCurrentKey ? "Replace API key (optional)" : "API key"}</label><input id="api-key" type="password" autoComplete="off" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder={hasCurrentKey ? "••••••••••••••••  (key stored)" : provider === "groq" ? "gsk_…" : "sk-or-…"} required={!hasCurrentKey} /><p className="field-description">Sent directly to the DigiTwin backend, encrypted at rest, and never included in exports. Saving makes a tiny test request that may incur provider charges.</p></>}
          </div>}

          {provider === "local" && <div className="setup-block guided-setup"><div><span>Guided local setup</span><p>Run the helper from the project folder. It checks Ollama and pulls the practical default model.</p></div><button type="button" className="copy-command" onClick={copySetup}><code>npm run setup:ai</code>{copied ? <Check size={15} /> : <Copy size={15} />}</button>{payload?.configuration.provider === "local" && !payload.status.available && <code>ollama serve</code>}{payload?.configuration.provider === "local" && payload.status.available && !payload.status.modelInstalled && <code>ollama pull {model}</code>}</div>}
          {provider === "later" && <div className="setup-later"><HardDrive size={22} /><div><strong>The workspace still works without AI.</strong><p>Onboarding, notes, memory search, profile, export, and deletion remain available. Chat will explain that AI is not configured.</p></div></div>}
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="form-notice" role="status"><Check size={15} />{notice}</p>}
          <div className="settings-actions"><button className="button-primary" disabled={saving || !payload}>{saving ? cloud ? "Testing connection…" : "Saving…" : cloud ? "Test & save connection" : "Save AI preference"}</button>{cloud && hasCurrentKey && <button type="button" className="button-text-danger" onClick={removeKey}>Delete stored key</button>}</div>}
        </form>
      </div>
    </section>

    <section className="settings-section"><div className="settings-label"><Download size={18} /><div><span className="section-number">02</span><h2>Your data</h2><p>Inspect, move, or erase your complete workspace.</p></div></div><div className="settings-content"><div className="setting-row"><div><strong>Export workspace</strong><p>Sources, memories, profile answers, and conversations as JSON. Credentials are excluded.</p></div><a className="button-secondary" href="/api/export"><Download size={15} /> Export JSON</a></div><div className="setting-row"><div><strong>Development storage</strong><p>Server-side local JSON. Authentication and multi-user isolation are not yet connected.</p></div><span className="status-badge">Single user</span></div>{!confirming ? <div className="setting-row danger-row"><div><strong>Erase local workspace</strong><p>Delete memories, sources, messages, and all stored API keys.</p></div><button className="button-danger" onClick={() => setConfirming(true)}><Trash2 size={15} /> Erase data</button></div> : <div className="setting-row danger-row"><div><strong>Are you absolutely sure?</strong><p>This cannot be undone. Export first if you need a copy.</p></div><div className="inline-actions"><button className="button-secondary" onClick={() => setConfirming(false)}>Cancel</button><button className="button-danger" onClick={clearWorkspace}>Erase permanently</button></div></div>}</div></section>
    <a className="settings-source" href="https://github.com/airyash/DigiTwin" target="_blank" rel="noreferrer"><GitBranch size={18} /><div><strong>Open source, by design</strong><p>Review the code, report an issue, or contribute on GitHub.</p></div><span>↗</span></a>
  </div>;
}
