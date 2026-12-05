import Link from "next/link";
import { getProfile } from "@/lib/data";
import { SocialLinks } from "@/components/social-links";

const nav = [
  { href: "/projects", label: "projects" },
  { href: "/certificates", label: "certificates" },
  { href: "/about", label: "about" },
  { href: "/contact", label: "contact" },
];

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const profile = await getProfile();
  const handle = profile.full_name.split(" ")[0]?.toLowerCase() || "me";

  return (
    <div className="grid-bg flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="font-mono text-sm font-semibold">
            <span className="text-accent">~/</span>
            {handle}
          </Link>
          <nav className="flex gap-1 overflow-x-auto font-mono text-sm sm:gap-2">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="rounded-md px-2 py-1 text-muted transition hover:bg-surface-2 hover:text-fg"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-muted sm:flex-row">
          <p className="font-mono">
            <span className="text-accent">$</span> built by {profile.full_name}
          </p>
          <SocialLinks socials={profile.socials} />
        </div>
      </footer>
    </div>
  );
}
