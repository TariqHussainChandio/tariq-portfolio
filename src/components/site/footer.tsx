import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail } from "lucide-react";
import { Container } from "@/components/ui";
import { GithubIcon } from "@/components/icons";
import type { Profile } from "@/lib/types";

export function Footer({ profile }: { profile: Profile }) {
  const github = profile.socials?.github;
  return (
    <footer className="mt-12 border-t border-border/70 bg-surface/40 backdrop-blur-sm">
      <Container className="flex flex-col items-center justify-between gap-3 py-4 sm:flex-row">
        <Link href="/" className="font-bold tracking-tight">
          {profile.full_name}
        </Link>
        <div className="flex items-center gap-1 text-sm text-muted">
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
          <span className="ml-2">
            © <CurrentYear /> {profile.full_name}
          </span>
        </div>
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
