import type { Metadata } from "next";
import { getProfile, getSkills, getTimeline } from "@/lib/data";
import { formatRange } from "@/lib/format";
import { SectionHeading } from "@/components/cards";
import type { TimelineItem } from "@/lib/types";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [profile, timeline, skills] = await Promise.all([getProfile(), getTimeline(), getSkills()]);
  const work = timeline.filter((t) => t.kind === "work");
  const education = timeline.filter((t) => t.kind === "education");

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <SectionHeading cmd="cat README.md" title={`About ${profile.full_name.split(" ")[0]}`} />
      {profile.bio ? (
        <p className="whitespace-pre-line text-lg leading-relaxed text-[#c9d3dd]">{profile.bio}</p>
      ) : (
        <p className="text-muted">Bio coming soon.</p>
      )}
      {profile.location && <p className="mt-4 font-mono text-sm text-muted">📍 {profile.location}</p>}

      {work.length > 0 && <Timeline title="Experience" cmd="git log --work" items={work} />}
      {education.length > 0 && <Timeline title="Education" cmd="git log --education" items={education} />}

      {skills.length > 0 && (
        <section className="mt-16">
          <SectionHeading cmd="echo $SKILLS" title="Skills" />
          <ul className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <li key={s.id} className="rounded-md border border-border bg-surface px-3 py-1 text-sm">
                {s.name}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Timeline({ title, cmd, items }: { title: string; cmd: string; items: TimelineItem[] }) {
  return (
    <section className="mt-16">
      <SectionHeading cmd={cmd} title={title} />
      <ol className="relative space-y-8 border-l border-border pl-6">
        {items.map((t) => (
          <li key={t.id} className="relative">
            <span className="absolute -left-[29px] top-1.5 size-2.5 rounded-full bg-accent ring-4 ring-bg" />
            <p className="font-mono text-xs text-muted">{formatRange(t.start_date, t.end_date)}</p>
            <h3 className="mt-1 font-semibold">{t.title}</h3>
            <p className="text-sm text-accent-2">
              {t.organization}
              {t.location && <span className="text-muted"> · {t.location}</span>}
            </p>
            {t.description && <p className="mt-2 whitespace-pre-line text-sm text-muted">{t.description}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
