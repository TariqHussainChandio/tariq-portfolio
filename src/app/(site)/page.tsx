import Image from "next/image";
import Link from "next/link";
import { getCertificates, getProfile, getProjects, getSkills } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { CertificateCard, EmptyState, ProjectCard, SectionHeading } from "@/components/cards";
import { SocialLinks } from "@/components/social-links";
import { ArrowRightIcon, FileIcon, MailIcon } from "@/components/icons";
import type { Skill } from "@/lib/types";

export default async function HomePage() {
  const [profile, projects, certificates, skills] = await Promise.all([
    getProfile(),
    getProjects(),
    getCertificates(),
    getSkills(),
  ]);
  const featured = (projects.filter((p) => p.featured).length ? projects.filter((p) => p.featured) : projects).slice(0, 4);
  const avatar = fileUrl(profile.avatar_path);
  const resume = fileUrl(profile.resume_path);

  return (
    <>
      {/* Hero */}
      <section className="glow">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 py-20 sm:py-28 md:grid-cols-[1fr_auto]">
          <div>
            <p className="caret font-mono text-sm text-accent">whoami</p>
            <h1 className="mt-3 font-mono text-4xl font-bold tracking-tight sm:text-5xl">{profile.full_name}</h1>
            {profile.headline && <p className="mt-3 text-lg text-accent-2 sm:text-xl">{profile.headline}</p>}
            {profile.bio && <p className="mt-5 max-w-2xl whitespace-pre-line text-muted">{profile.bio}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/projects" className="btn btn-primary">
                view projects <ArrowRightIcon width={16} height={16} />
              </Link>
              <Link href="/contact" className="btn btn-ghost">
                <MailIcon width={16} height={16} /> contact
              </Link>
              {resume && (
                <a href={resume} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <FileIcon width={16} height={16} /> resume
                </a>
              )}
            </div>
            <div className="mt-6">
              <SocialLinks socials={profile.socials} />
            </div>
          </div>
          {avatar && (
            <div className="relative mx-auto size-44 overflow-hidden rounded-2xl border border-border shadow-[0_0_60px_-15px] shadow-accent/40 sm:size-56">
              <Image src={avatar} alt={profile.full_name} fill sizes="224px" className="object-cover" priority />
            </div>
          )}
        </div>
      </section>

      {/* Featured projects */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <SectionHeading cmd="ls ./projects --featured" title="Featured projects" />
        {featured.length ? (
          <div className="grid gap-6 md:grid-cols-2">
            {featured.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ) : (
          <EmptyState>No projects published yet.</EmptyState>
        )}
        {projects.length > featured.length && (
          <Link href="/projects" className="mt-8 inline-flex items-center gap-1 font-mono text-sm text-accent hover:underline">
            all projects <ArrowRightIcon width={14} height={14} />
          </Link>
        )}
      </section>

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 py-16">
          <SectionHeading cmd="cat skills.json" title="Skills" />
          <SkillGroups skills={skills} />
        </section>
      )}

      {/* Certificates */}
      {certificates.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 py-16">
          <SectionHeading cmd="ls ./certificates | head -3" title="Recent certificates" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.slice(0, 3).map((c) => (
              <CertificateCard key={c.id} cert={c} />
            ))}
          </div>
          <Link href="/certificates" className="mt-8 inline-flex items-center gap-1 font-mono text-sm text-accent hover:underline">
            all certificates <ArrowRightIcon width={14} height={14} />
          </Link>
        </section>
      )}
    </>
  );
}

function SkillGroups({ skills }: { skills: Skill[] }) {
  const groups = Map.groupBy(skills, (s) => s.category);
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[...groups].map(([category, items]) => (
        <div key={category} className="rounded-xl border border-border bg-surface p-5">
          <h3 className="mb-3 font-mono text-sm text-accent-2">{`"${category}"`}: [</h3>
          <ul className="flex flex-wrap gap-2 pl-3">
            {items.map((s) => (
              <li key={s.id} className="rounded-md bg-surface-2 px-2.5 py-1 text-sm" title={s.level ? `${s.level}/5` : undefined}>
                {s.name}
              </li>
            ))}
          </ul>
          <p className="mt-3 font-mono text-sm text-accent-2">]</p>
        </div>
      ))}
    </div>
  );
}
