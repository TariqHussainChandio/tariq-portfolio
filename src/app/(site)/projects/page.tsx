import type { Metadata } from "next";
import { getProjects } from "@/lib/data";
import { EmptyState, ProjectCard, SectionHeading } from "@/components/cards";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <SectionHeading cmd="ls -la ./projects" title="Projects">
        Things I&apos;ve designed, built and shipped.
      </SectionHeading>
      {projects.length ? (
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <EmptyState>No projects published yet.</EmptyState>
      )}
    </section>
  );
}
