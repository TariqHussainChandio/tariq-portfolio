"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The email link signs the user in (the client exchanges the ?code= in the URL for a session).
  useEffect(() => {
    const supabase = supabaseBrowser();
    supabase.auth.getSession().then(({ data }) => data.session && setReady(true));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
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

  if (!ready) {
    return <p className="font-mono text-sm text-muted">Verifying reset link… If nothing happens, request a new link from the sign-in page.</p>;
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
