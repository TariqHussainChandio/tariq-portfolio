import { FolderOpen } from "lucide-react";
import { getProfile, getProjects } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { EmptyState, Section } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { GithubIcon } from "@/components/icons";
import { ProjectCard } from "@/components/project-card";
import { ProjectGrid } from "@/components/project-grid";

export const metadata = pageMetadata({
  title: "Projects",
  description: "Software projects by Tariq Hussain: mobile apps, backend APIs and full-stack web applications.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const [projects, profile] = await Promise.all([getProjects(), getProfile()]);
  const github = profile.socials?.github;

  return (
    <Section title="Projects" headingAs="h1" description={<>Things I&apos;ve designed, built and shipped.</>}>
      {projects.length ? (
        <Reveal>
          <ProjectGrid items={projects.map((p) => ({ id: p.id, tech: p.tech_stack, card: <ProjectCard project={p} /> }))} />
        </Reveal>
      ) : (
        <Reveal>
          <EmptyState
            icon={FolderOpen}
            title="Projects coming soon"
            action={
              github && (
                <a href={github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <GithubIcon width={16} height={16} /> GitHub
                </a>
              )
            }
          >
            No projects published yet.
          </EmptyState>
        </Reveal>
      )}
    </Section>
  );
}
