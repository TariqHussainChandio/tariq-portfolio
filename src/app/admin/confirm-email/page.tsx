"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { completeEmailLink } from "../_components/email-link";

export default function ConfirmEmailPage() {
  const [state, setState] = useState<{ kind: "checking" } | { kind: "done" } | { kind: "error"; message: string }>({ kind: "checking" });

  useEffect(() => {
    completeEmailLink().then((r) => {
      if (r.error) setState({ kind: "error", message: r.error });
      else if (!r.handled) setState({ kind: "error", message: "This confirmation link is incomplete. Open it directly from the email." });
      else setState({ kind: "done" });
    });
  }, []);

  return (
    <div className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-surface p-6 font-mono text-sm">
      {state.kind === "checking" && <p className="text-muted">confirming…</p>}
      {state.kind === "done" && (
        <>
          <p className="text-accent">✓ Email confirmed</p>
          <p className="text-muted">
            If you changed your email, confirm the link sent to the other address too. The change completes once both are confirmed.
          </p>
        </>
      )}
      {state.kind === "error" && <p className="text-danger">✗ {state.message}</p>}
      {state.kind !== "checking" && (
        <Link href="/admin" className="btn btn-ghost w-full">
          go to admin
        </Link>
      )}
    </div>
  );
}
