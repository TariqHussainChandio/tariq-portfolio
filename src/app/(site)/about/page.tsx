import Image from "next/image";
import { Briefcase, Download, GraduationCap, Mail, MapPin, UserRound } from "lucide-react";
import { getProfile, getSkills, getTimeline } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { formatRange, tidyCase } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import type { TimelineItem } from "@/lib/types";
import { Container, Section, SectionHeading } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ContactCta } from "@/components/contact-cta";
import { SkillsSection } from "@/components/skills-section";
import { GithubIcon } from "@/components/icons";

export const metadata = pageMetadata({
  title: "About",
  description: "About Tariq Hussain: background, experience, education and skills.",
  path: "/about",
});

export default async function AboutPage() {
  const [profile, timeline, skills] = await Promise.all([getProfile(), getTimeline(), getSkills()]);
  const work = timeline.filter((t) => t.kind === "work");
  const education = timeline.filter((t) => t.kind === "education");
  const avatar = fileUrl(profile.avatar_path);
  const resume = fileUrl(profile.resume_path);

  const github = profile.socials?.github;
  const facts = [
    profile.location && { icon: MapPin, label: "Location", value: profile.location },
    profile.headline && { icon: UserRound, label: "Role", value: tidyCase(profile.headline) },
    profile.public_email && { icon: Mail, label: "Email", value: profile.public_email, href: `mailto:${profile.public_email}` },
    github && { icon: GithubIcon, label: "GitHub", value: github.replace(/^https?:\/\/(www\.)?/, ""), href: github, external: true },
    resume && { icon: Download, label: "Resume", value: "Download", href: resume, external: true },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; href?: string; external?: boolean }[];

  return (
    <>
      <Container className="py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-16">
          {/* Photo */}
          <aside className="fade-up lg:sticky lg:top-24 lg:self-start">
            <div className="card overflow-hidden">
              {avatar && (
                <div className="relative aspect-square bg-surface-2">
                  <Image src={avatar} alt={profile.full_name} fill preload sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" />
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-surface to-transparent" />
                </div>
              )}
              <div className="p-6">
                <p className="text-xl font-bold tracking-tight">{profile.full_name}</p>
              </div>
            </div>
          </aside>

          {/* Bio and story */}
          <div>
            <div className="fade-up" style={{ "--delay": "80ms" } as React.CSSProperties}>
              <SectionHeading as="h1" title={`About ${profile.full_name.split(" ")[0]}`} />
              {profile.bio ? (
                <p className="whitespace-pre-line text-lg leading-8 text-fg-soft">{profile.bio}</p>
              ) : (
                <p className="text-muted">Bio coming soon.</p>
              )}
            </div>
            {work.length > 0 && <Timeline title="Experience" icon={Briefcase} items={work} />}
            {education.length > 0 && <Timeline title="Education" icon={GraduationCap} items={education} />}
          </div>
        </div>
      </Container>

      <SkillsSection skills={skills} description="Languages, frameworks and tools I use to build software." />

      {facts.length > 0 && (
        <Section title="Details" description="Quick facts and ways to reach me.">
          <Stagger as="ul" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {facts.map(({ icon: Icon, label, value, href, external }) => (
              <StaggerItem as="li" key={label} className="card flex gap-4 p-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
                  <p className="mt-1 break-words font-semibold leading-snug">
                    {href ? (
                      <a
                        href={href}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="hover:text-accent"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      )}

      <ContactCta />
    </>
  );
}

function Timeline({ title, icon: Icon, items }: { title: string; icon: typeof Briefcase; items: TimelineItem[] }) {
  return (
    <section className="mt-16">
      <Reveal>
        <SectionHeading title={title} />
      </Reveal>
      <Stagger as="ol" className="relative space-y-6 border-l-2 border-border pl-8">
        {items.map((t) => (
          <StaggerItem as="li" key={t.id} className="relative">
            <span className="absolute -left-[3.05rem] top-1 grid size-8 place-items-center rounded-full border-2 border-accent/40 bg-surface text-accent shadow-sm">
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="card p-5">
              <h3 className="text-lg font-semibold tracking-tight">{t.title}</h3>
              <p className="mt-0.5 text-sm font-medium text-fg-soft">
                {t.organization}
                {t.location && <span className="text-muted"> · {t.location}</span>}
              </p>
              <p className="mt-1.5 font-mono text-xs font-medium text-accent">{formatRange(t.start_date, t.end_date)}</p>
              {t.description && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{t.description}</p>}
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
