"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email"));
    setBusy(true);
    setMsg(null);
    const supabase = supabaseBrowser();

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: String(fd.get("password")) });
      setBusy(false);
      if (error) return setMsg({ ok: false, text: error.message });
      router.replace("/admin");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      setBusy(false);
      setMsg(
        error
          ? { ok: false, text: error.message }
          : { ok: true, text: "If that email has an account, a reset link is on its way." },
      );
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-surface p-6">
      <div>
        <p className="font-mono text-sm text-accent">$ sudo login</p>
        <h1 className="mt-1 font-mono text-xl font-semibold">{mode === "login" ? "Admin sign in" : "Reset password"}</h1>
      </div>
      <label className="block">
        <span className="mb-1.5 block font-mono text-xs text-muted">email</span>
        <input name="email" type="email" required autoComplete="email" className="input" />
      </label>
      {mode === "login" && (
        <label className="block">
          <span className="mb-1.5 block font-mono text-xs text-muted">password</span>
          <input name="password" type="password" required autoComplete="current-password" className="input" />
        </label>
      )}
      {msg && <p className={`font-mono text-sm ${msg.ok ? "text-accent" : "text-danger"}`}>{msg.text}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "…" : mode === "login" ? "sign in" : "send reset link"}
      </button>
      <button
        type="button"
        className="w-full font-mono text-xs text-muted hover:text-accent"
        onClick={() => {
          setMode(mode === "login" ? "forgot" : "login");
          setMsg(null);
        }}
      >
        {mode === "login" ? "forgot password?" : "back to sign in"}
      </button>
    </form>
  );
}
