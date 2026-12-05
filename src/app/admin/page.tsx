"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

const tables = [
  { table: "projects", label: "projects", href: "/admin/projects" },
  { table: "certificates", label: "certificates", href: "/admin/certificates" },
  { table: "skills", label: "skills", href: "/admin/skills" },
  { table: "timeline", label: "experience", href: "/admin/timeline" },
] as const;

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [unread, setUnread] = useState<number | null>(null);

  useEffect(() => {
    const supabase = supabaseBrowser();
    tables.forEach(async ({ table }) => {
      const { count } = await supabase.from(table).select("id", { count: "exact", head: true });
      setCounts((c) => ({ ...c, [table]: count ?? 0 }));
    });
    supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false)
      .then(({ count }) => setUnread(count ?? 0));
  }, []);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="font-mono text-sm text-accent">$ status</p>
      <h1 className="mt-1 font-mono text-2xl font-semibold">Dashboard</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((t) => (
          <Link key={t.table} href={t.href} className="rounded-xl border border-border bg-surface p-5 transition hover:border-accent/60">
            <p className="font-mono text-3xl font-bold">{counts[t.table] ?? "–"}</p>
            <p className="mt-1 font-mono text-sm text-muted">{t.label}</p>
          </Link>
        ))}
        <Link href="/admin/messages" className="rounded-xl border border-border bg-surface p-5 transition hover:border-accent/60">
          <p className={`font-mono text-3xl font-bold ${unread ? "text-accent" : ""}`}>{unread ?? "–"}</p>
          <p className="mt-1 font-mono text-sm text-muted">unread messages</p>
        </Link>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/admin/projects" className="btn btn-primary">
          + add project
        </Link>
        <Link href="/admin/certificates" className="btn btn-ghost">
          + add certificate
        </Link>
        <Link href="/" target="_blank" className="btn btn-ghost">
          view site ↗
        </Link>
      </div>
    </div>
  );
}
