import Link from "next/link";
import { ArrowRight, Award, Briefcase, Download, GraduationCap, Mail, MapPin, type LucideIcon } from "lucide-react";
import { getCertificates, getProfile, getProjects, getSkills, getTimeline } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { tidyCase } from "@/lib/format";
import { Container, Section } from "@/components/ui";
import { Stagger, StaggerItem } from "@/components/motion";
import { ProjectCard } from "@/components/project-card";
import { CertificateCard } from "@/components/certificate-card";
import { SkillsSection } from "@/components/skills-section";
import { SocialLinks } from "@/components/social-links";
import { ContactCta } from "@/components/contact-cta";
import { HeroPhoto } from "@/components/home/hero-client";

type Highlight = { icon: LucideIcon; label: string; value: string; details?: string[] };

const year = (date: string | null) => (date ? date.slice(0, 4) : "Present");

export default async function HomePage() {
  const [profile, projects, certificates, skills, timeline] = await Promise.all([
    getProfile(),
    getProjects(),
    getCertificates(),
    getSkills(),
    getTimeline(),
  ]);
  const starred = projects.filter((p) => p.featured);
  const featured = (starred.length ? starred : projects).slice(0, 4);
  const avatar = fileUrl(profile.avatar_path);
  const resume = fileUrl(profile.resume_path);

  // "At a glance" facts, all from real data: current role or education, latest certificate, location.
  const work = timeline.find((t) => t.kind === "work");
  const education = timeline.find((t) => t.kind === "education");
  const latestCert = certificates.at(-1); // certificates come oldest first
  const highlights = [
    work && {
      icon: Briefcase,
      label: "Experience",
      value: work.title,
      details: [work.organization, `${year(work.start_date)} – ${year(work.end_date)}`],
    },
    !work &&
      education && {
        icon: GraduationCap,
        label: "Education",
        value: education.title,
        details: [education.organization, `${year(education.start_date)} – ${year(education.end_date)}`],
      },
    latestCert && { icon: Award, label: "Latest certification", value: latestCert.title, details: [latestCert.issuer] },
    profile.location && { icon: MapPin, label: "Based in", value: profile.location },
  ].filter(Boolean) as Highlight[];

  const viewAll = (href: string) => (
    <Link href={href} className="group inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-accent">
      View all <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-x-clip">
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:py-28">
          <div className="text-center lg:text-left">
            <h1 className="fade-up text-5xl font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">{profile.full_name}</h1>
            {profile.headline && (
              <p className="fade-up mt-4 text-xl font-medium text-fg-soft sm:text-2xl" style={{ "--delay": "80ms" } as React.CSSProperties}>
                {tidyCase(profile.headline)}
              </p>
            )}
            {profile.bio && (
              <div className="fade-up mx-auto mt-6 max-w-2xl lg:mx-0" style={{ "--delay": "160ms" } as React.CSSProperties}>
                <p className="line-clamp-3 text-lg leading-relaxed text-muted">{profile.bio}</p>
                <Link href="/about" className="group mt-2 inline-flex items-center gap-1 rounded-md text-sm font-semibold text-accent">
                  Read more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
            )}
            <div
              className="fade-up mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
              style={{ "--delay": "240ms" } as React.CSSProperties}
            >
              {/* Lead with the projects once there are some; until then, with a way to get in touch. */}
              {projects.length > 0 ? (
                <Link href="/projects" className="btn btn-primary group">
                  View Projects <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              ) : (
                <Link href="/contact" className="btn btn-primary group">
                  <Mail className="size-4" aria-hidden /> Get in touch
                </Link>
              )}
              {resume && (
                <a href={resume} target="_blank" rel="noopener noreferrer" download className="btn btn-ghost">
                  <Download className="size-4" aria-hidden /> Download Resume
                </a>
              )}
            </div>
            <div className="fade-up mt-6 flex justify-center lg:justify-start" style={{ "--delay": "300ms" } as React.CSSProperties}>
              <SocialLinks socials={profile.socials} email={profile.public_email} className="-ml-2" />
            </div>
          </div>
          {avatar && (
            <div className="fade-up order-first lg:order-last" style={{ "--delay": "100ms" } as React.CSSProperties}>
              <HeroPhoto src={avatar} alt={profile.full_name} />
            </div>
          )}
        </Container>
      </section>

      {/* At a glance */}
      {highlights.length > 0 && (
        <Container>
          <Stagger as="ul" className="card grid divide-y divide-border sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
            {highlights.map(({ icon: Icon, label, value, details }) => (
              <StaggerItem as="li" key={label} className="flex gap-4 p-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
                  <p className="mt-1 font-semibold leading-snug">{value}</p>
                  {details?.map((d) => (
                    <p key={d} className="mt-0.5 text-sm text-muted">
                      {d}
                    </p>
                  ))}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      )}

      <SkillsSection skills={skills} description="Languages, frameworks and tools I use to build software." />

      {/* Featured projects: hidden until there is something to show. */}
      {featured.length > 0 && (
        <Section title="Featured projects" description="A selection of things I've built." action={viewAll("/projects")}>
          <Stagger as="ul" className="grid gap-6 md:grid-cols-2">
            {featured.map((p) => (
              <StaggerItem as="li" key={p.id}>
                <ProjectCard project={p} />
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      )}

      {/* Certificates */}
      {certificates.length > 0 && (
        <Section title="Certificates" description="Courses and credentials I've completed." action={viewAll("/certificates")}>
          <Stagger as="ul" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.slice(0, 3).map((c) => (
              <StaggerItem as="li" key={c.id}>
                <CertificateCard cert={c} />
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      )}

      <ContactCta />
    </>
  );
}
