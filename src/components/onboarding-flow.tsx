"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { onboardingSteps } from "@/lib/onboarding";
import { TwinMark } from "./app-shell";

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const reviewing = step === onboardingSteps.length;
  const current = onboardingSteps[Math.min(step, onboardingSteps.length - 1)];

  function next() {
    const missing = current.questions.find((question) => question.required && !answers[question.id]?.trim());
    if (missing) return setError(`${missing.label} is required.`);
    setError("");
    setStep((value) => value + 1);
  }

  async function finish() {
    setSaving(true);
    setError("");
    const response = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: Object.entries(answers).map(([id, value]) => ({ id, value })) }),
    });
    const data = await response.json();
    if (!response.ok) {
      setSaving(false);
      return setError(data.error || "Could not create your foundation.");
    }
    router.push("/");
    router.refresh();
  }

  return <main className="onboarding-shell">
    <header className="onboarding-header"><Link href="/" className="brand"><TwinMark /> DigiTwin</Link><Link href="/" className="text-link">Skip for now</Link></header>
    <div className="onboarding-progress" aria-label={`Step ${Math.min(step + 1, 4)} of 4`}>{[0, 1, 2, 3].map((item) => <span key={item} className={item <= step ? "complete" : ""} />)}</div>
    <section className="onboarding-content">
      <div className="onboarding-intro"><span className="eyebrow">{reviewing ? "Your foundation" : `${current.eyebrow} · 0${step + 1}`}</span><h1>{reviewing ? "This is what your twin knows." : current.title}</h1><p>{reviewing ? "Everything below comes directly from your answers. Review it before it becomes part of your workspace." : "Answer only what feels useful. You can revise every answer later."}</p></div>

      {!reviewing ? <div className="question-list">{current.questions.map((question) => <div className="question" key={question.id}>
        <label htmlFor={question.id}>{question.label}{question.required && <span aria-hidden="true"> *</span>}</label>
        <p>{question.description}</p>
        {question.kind === "select" ? <div className="choice-list" id={question.id}>{question.options?.map((option) => <button type="button" key={option} aria-pressed={answers[question.id] === option} className={`choice ${answers[question.id] === option ? "selected" : ""}`} onClick={() => setAnswers((value) => ({ ...value, [question.id]: option }))}><span className="choice-indicator">{answers[question.id] === option && <Check size={13} />}</span>{option}</button>)}</div> : question.kind === "textarea" ? <textarea id={question.id} value={answers[question.id] || ""} onChange={(event) => setAnswers((value) => ({ ...value, [question.id]: event.target.value }))} placeholder={question.placeholder} /> : <input id={question.id} value={answers[question.id] || ""} onChange={(event) => setAnswers((value) => ({ ...value, [question.id]: event.target.value }))} placeholder={question.placeholder} autoFocus={question.id === "name"} />}
      </div>)}</div> : <div className="review-list">{onboardingSteps.flatMap((item) => item.questions).filter((question) => answers[question.id]?.trim()).map((question) => <div className="review-item" key={question.id}><span>{question.label}</span><p>{answers[question.id]}</p><small>Explicit answer · Confirmed</small></div>)}</div>}

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="onboarding-actions">
        <button className="button-secondary" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0 || saving}><ArrowLeft size={16} /> Back</button>
        {reviewing ? <button className="button-primary" onClick={finish} disabled={saving}>{saving ? "Creating your foundation…" : "Confirm and enter DigiTwin"}<ArrowRight size={16} /></button> : <button className="button-primary" onClick={next}>Continue <ArrowRight size={16} /></button>}
      </div>
      <p className="privacy-note">Your answers are stored in your local workspace. No account or external AI service is required.</p>
    </section>
  </main>;
}
