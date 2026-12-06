import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail } from "lucide-react";
import { Container } from "@/components/ui";
import { GithubIcon } from "@/components/icons";
import { tidyCase } from "@/lib/format";
import type { Profile } from "@/lib/types";

export function Footer({ profile }: { profile: Profile }) {
  const github = profile.socials?.github;
  return (
    <footer className="mt-12 border-t border-border/70 bg-surface/40 backdrop-blur-sm">
      <Container className="grid items-center gap-5 py-5 text-center sm:grid-cols-3 sm:text-left">
        <div>
          <Link href="/" className="font-bold tracking-tight">
            {profile.full_name}
          </Link>
          {profile.headline && <p className="mt-1 text-sm text-muted">{tidyCase(profile.headline)}</p>}
        </div>
        <div className="flex flex-col items-center">
          <Link href="/contact" className="text-sm font-semibold transition-colors hover:text-accent">
            Contact
          </Link>
          <div className="mt-1 flex items-center gap-1">
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className="icon-btn">
                <GithubIcon width={19} height={19} />
              </a>
            )}
            {profile.public_email && (
              <a href={`mailto:${profile.public_email}`} aria-label="Email" title="Email" className="icon-btn">
                <Mail className="size-[19px]" aria-hidden />
              </a>
            )}
          </div>
        </div>
        <p className="text-sm text-muted sm:text-right">
          © <CurrentYear /> {profile.full_name}
        </p>
      </Container>
    </footer>
  );
}

/** The year changes rarely, so it is cached instead of making every page dynamic. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
