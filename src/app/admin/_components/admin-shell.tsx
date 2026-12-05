"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase/browser";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/reset-password", "/admin/confirm-email"];

const links = [
  { href: "/admin", label: "dashboard" },
  { href: "/admin/profile", label: "profile" },
  { href: "/admin/projects", label: "projects" },
  { href: "/admin/certificates", label: "certificates" },
  { href: "/admin/skills", label: "skills" },
  { href: "/admin/timeline", label: "experience" },
  { href: "/admin/messages", label: "messages" },
  { href: "/admin/settings", label: "account" },
];

type AuthState = { status: "loading" } | { status: "signed-out" } | { status: "forbidden"; user: User } | { status: "admin"; user: User };

const AdminUserContext = createContext<User | null>(null);
export function useAdminUser() {
  const user = use(AdminUserContext);
  if (!user) throw new Error("useAdminUser must be used inside the admin area");
  return user;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });
  const isPublic = PUBLIC_ADMIN_PATHS.includes(pathname);

  useEffect(() => {
    const supabase = supabaseBrowser();
    let cancelled = false;

    async function check(user: User | null) {
      if (!user) return !cancelled && setAuth({ status: "signed-out" });
      const { data } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
      if (!cancelled) setAuth(data ? { status: "admin", user } : { status: "forbidden", user });
    }

    supabase.auth.getUser().then(({ data }) => check(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") setAuth({ status: "signed-out" });
      else if (event === "USER_UPDATED" || event === "SIGNED_IN") check(session?.user ?? null);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isPublic && auth.status === "signed-out") router.replace("/admin/login");
  }, [auth.status, isPublic, router]);

  if (isPublic) return <div className="grid-bg flex min-h-screen items-center justify-center p-5">{children}</div>;

  if (auth.status === "loading" || auth.status === "signed-out") {
    return <div className="flex min-h-screen items-center justify-center font-mono text-sm text-muted">authenticating…</div>;
  }

  if (auth.status === "forbidden") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 font-mono text-sm">
        <p className="text-danger">403 · this account is not an admin</p>
        <button className="btn btn-ghost" onClick={() => supabaseBrowser().auth.signOut()}>
          sign out
        </button>
      </div>
    );
  }

  return (
    <AdminUserContext value={auth.user}>
      <div className="flex min-h-screen flex-col md:flex-row">
        <aside className="border-b border-border bg-surface md:w-56 md:shrink-0 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between px-4 py-4 md:block">
            <Link href="/" className="font-mono text-sm font-semibold">
              <span className="text-accent">~/</span>admin
            </Link>
            <p className="hidden truncate pt-1 text-xs text-muted md:block">{auth.user.email}</p>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-2 pb-2 font-mono text-sm md:flex-col md:pb-4">
            {links.map((l) => {
              const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 transition ${active ? "bg-surface-2 text-accent" : "text-muted hover:text-fg"}`}
                >
                  {l.label}
                </Link>
              );
            })}
            <button
              onClick={() => supabaseBrowser().auth.signOut()}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-left text-muted hover:text-danger"
            >
              sign out
            </button>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-5 md:p-8">{children}</main>
      </div>
    </AdminUserContext>
  );
}
