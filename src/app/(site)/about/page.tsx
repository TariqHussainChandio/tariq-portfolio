import Image from "next/image";
import { Briefcase, Download, GraduationCap, Mail, MapPin, UserRound } from "lucide-react";
import { getProfile, getSkills, getTimeline } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { formatRange, tidyCase } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import type { TimelineItem } from "@/lib/types";
import { Container, SectionHeading } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ContactCta } from "@/components/contact-cta";
import { SkillsSection } from "@/components/skills-section";
import { SocialLinks } from "@/components/social-links";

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

  const facts = [
    profile.location && { icon: MapPin, label: "Location", value: profile.location },
    profile.headline && { icon: UserRound, label: "Role", value: tidyCase(profile.headline) },
    profile.public_email && { icon: Mail, label: "Email", value: profile.public_email, href: `mailto:${profile.public_email}` },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; href?: string }[];

  return (
    <>
      <Container className="py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-16">
          {/* Photo and quick facts */}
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
                {facts.length > 0 && (
                  <dl className="mt-5 space-y-4">
                    {facts.map(({ icon: Icon, label, value, href }) => (
                      <div key={label} className="flex gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
                          <dd className="text-sm font-medium">
                            {href ? (
                              <a href={href} className="hover:text-accent">
                                {value.includes("@") ? (
                                  <>
                                    {value.slice(0, value.indexOf("@"))}
                                    <wbr />
                                    {value.slice(value.indexOf("@"))}
                                  </>
                                ) : (
                                  value
                                )}
                              </a>
                            ) : (
                              value
                            )}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {resume && (
                    <a href={resume} target="_blank" rel="noopener noreferrer" download className="btn btn-ghost btn-sm">
                      <Download className="size-4" aria-hidden /> Download Resume
                    </a>
                  )}
                  <SocialLinks socials={profile.socials} />
                </div>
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
