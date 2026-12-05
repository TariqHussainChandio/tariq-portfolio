"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { completeEmailLink } from "../_components/email-link";

type State = { kind: "checking" } | { kind: "ready" } | { kind: "invalid"; message: string };

export default function ResetPasswordPage() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "checking" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const result = await completeEmailLink();
      if (result.error) return setState({ kind: "invalid", message: result.error });
      const { data } = await supabaseBrowser().auth.getSession();
      setState(
        data.session
          ? { kind: "ready" }
          : { kind: "invalid", message: "This reset link is invalid or has expired. Request a new one." },
      );
    })();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password"));
    if (password !== String(fd.get("confirm"))) return setError("Passwords do not match.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    router.replace("/admin");
  }

  if (state.kind === "checking") {
    return <p className="font-mono text-sm text-muted">verifying reset link…</p>;
  }

  if (state.kind === "invalid") {
    return (
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-surface p-6">
        <p className="font-mono text-sm text-danger">✗ {state.message}</p>
        <Link href="/admin/login" className="btn btn-ghost w-full">
          back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-surface p-6">
      <h1 className="font-mono text-xl font-semibold">Choose a new password</h1>
      <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="new password" className="input" />
      <input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="confirm password" className="input" />
      {error && <p className="font-mono text-sm text-danger">{error}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy ? "…" : "update password"}
      </button>
    </form>
  );
}
