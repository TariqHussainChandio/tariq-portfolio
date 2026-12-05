"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { useAdminUser } from "../_components/admin-shell";

type Msg = { ok: boolean; text: string } | null;

export default function AccountSettingsPage() {
  const user = useAdminUser();
  return (
    <div className="mx-auto max-w-xl space-y-8">
      <h1 className="font-mono text-2xl font-semibold">Account</h1>
      <ChangeEmail currentEmail={user.email ?? ""} pendingEmail={user.new_email} />
      <ChangePassword email={user.email ?? ""} />
    </div>
  );
}

function ChangeEmail({ currentEmail, pendingEmail }: { currentEmail: string; pendingEmail?: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    if (email.toLowerCase() === currentEmail.toLowerCase()) return setMsg({ ok: false, text: "That is already your email." });
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser(
      { email },
      { emailRedirectTo: `${window.location.origin}/admin/confirm-email` },
    );
    setBusy(false);
    setMsg(
      error
        ? { ok: false, text: error.message }
        : { ok: true, text: `Confirmation links sent to ${currentEmail} and ${email}. Click both to finish the change.` },
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <div>
        <h2 className="font-mono text-sm text-accent">change email</h2>
        <p className="mt-1 text-sm text-muted">
          Current: <span className="text-fg">{currentEmail}</span>
          {pendingEmail && <> · pending confirmation: <span className="text-fg">{pendingEmail}</span></>}
        </p>
      </div>
      <input name="email" type="email" required autoComplete="email" placeholder="new email" className="input" />
      {msg && <p className={`font-mono text-sm ${msg.ok ? "text-accent" : "text-danger"}`}>{msg.text}</p>}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "…" : "update email"}
      </button>
    </form>
  );
}

function ChangePassword({ email }: { email: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const current = String(fd.get("current"));
    const next = String(fd.get("next"));
    if (next !== String(fd.get("confirm"))) return setMsg({ ok: false, text: "New passwords do not match." });
    if (next.length < 8) return setMsg({ ok: false, text: "Use at least 8 characters." });

    setBusy(true);
    setMsg(null);
    const supabase = supabaseBrowser();
    // Re-check the current password before allowing a change.
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password: current });
    if (authError) {
      setBusy(false);
      return setMsg({ ok: false, text: "Current password is incorrect." });
    }
    const { error } = await supabase.auth.updateUser({ password: next });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    form.reset();
    setMsg({ ok: true, text: "Password updated ✓" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <h2 className="font-mono text-sm text-accent">change password</h2>
      <input name="current" type="password" required autoComplete="current-password" placeholder="current password" className="input" />
      <input name="next" type="password" required minLength={8} autoComplete="new-password" placeholder="new password (min 8 chars)" className="input" />
      <input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="confirm new password" className="input" />
      {msg && <p className={`font-mono text-sm ${msg.ok ? "text-accent" : "text-danger"}`}>{msg.text}</p>}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "…" : "update password"}
      </button>
    </form>
  );
}
