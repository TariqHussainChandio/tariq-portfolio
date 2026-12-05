"use client";

import { useState } from "react";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/env";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not send your message.");
      form.reset();
      setStatus({ kind: "sent" });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Could not send your message." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="rounded-xl border border-accent/40 bg-surface p-8 font-mono">
        <p className="text-accent">✓ message sent</p>
        <p className="mt-2 text-sm text-muted">Thanks for reaching out. I&apos;ll reply to your email soon.</p>
        <button className="btn btn-ghost mt-6" onClick={() => setStatus({ kind: "idle" })}>
          send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-surface p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="name">
          <input name="name" required maxLength={120} autoComplete="name" className="input" />
        </Field>
        <Field label="email">
          <input name="email" type="email" required maxLength={254} autoComplete="email" className="input" />
        </Field>
      </div>
      <Field label="subject (optional)">
        <input name="subject" maxLength={200} className="input" />
      </Field>
      <Field label="message">
        <textarea name="message" required maxLength={5000} rows={6} className="input resize-y" />
      </Field>
      {/* Honeypot for bots: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.kind === "error" && (
        <p role="alert" className="font-mono text-sm text-danger">
          ✗ {status.message}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "sending…" : "send message"}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-xs text-muted">{label}</span>
      {children}
    </label>
  );
}
