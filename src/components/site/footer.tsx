import Link from "next/link";
import { cacheLife } from "next/cache";
import { Container } from "@/components/ui";
import { SocialLinks } from "@/components/social-links";
import { NAV_LINKS } from "@/lib/nav";
import type { Profile } from "@/lib/types";
import { tidyCase } from "@/lib/format";

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="mt-12 border-t border-border/70 bg-surface/40 backdrop-blur-sm">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_auto]">
        <div>
          <Link href="/" className="text-lg font-bold tracking-tight">
            {profile.full_name}
          </Link>
          {profile.headline && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{tidyCase(profile.headline)}</p>}
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {NAV_LINKS.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-muted transition-colors hover:text-accent">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SocialLinks socials={profile.socials} email={profile.public_email} className="-ml-2 md:ml-0 md:self-start" />
      </Container>
      <div className="border-t border-border/70">
        <Container className="py-5 text-center text-sm text-muted md:text-left">
          © <CurrentYear /> {profile.full_name}
        </Container>
      </div>
    </footer>
  );
}

/** The year changes rarely, so it is cached instead of making every page dynamic. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
