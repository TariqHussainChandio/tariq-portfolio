import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getProject, getProjects } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { formatRange } from "@/lib/format";
import { TechTags } from "@/components/cards";
import { ExternalIcon, GithubIcon } from "@/components/icons";

const PLACEHOLDER = "__placeholder__";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = slug === PLACEHOLDER ? null : await getProject(slug);
  if (!project) return { title: "Project not found" };
  const cover = fileUrl(project.cover_path);
  return {
    title: project.title,
    description: project.summary,
    openGraph: cover ? { images: [cover] } : undefined,
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();
  const project = await getProject(slug);
  if (!project) notFound();

  const cover = fileUrl(project.cover_path);
  const dates = formatRange(project.started_on, project.finished_on);

  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <Link href="/projects" className="font-mono text-sm text-muted hover:text-accent">
        cd ../projects
      </Link>
      <h1 className="mt-4 font-mono text-3xl font-bold sm:text-4xl">{project.title}</h1>
      {dates && <p className="mt-2 font-mono text-sm text-muted">{dates}</p>}
      <p className="mt-4 text-lg text-muted">{project.summary}</p>
      <div className="mt-5">
        <TechTags items={project.tech_stack} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {project.repo_url && (
          <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            <GithubIcon width={16} height={16} /> source
          </a>
        )}
        {project.live_url && (
          <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <ExternalIcon width={16} height={16} /> live demo
          </a>
        )}
      </div>

      {cover && (
        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-xl border border-border">
          <Image src={cover} alt={project.title} fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" priority />
        </div>
      )}

      {project.body && (
        <div className="prose-dev mt-10">
          <ReactMarkdown>{project.body}</ReactMarkdown>
        </div>
      )}

      {project.gallery_paths.length > 0 && (
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {project.gallery_paths.map((p) => {
            const src = fileUrl(p)!;
            return (
              <a key={p} href={src} target="_blank" rel="noopener noreferrer" className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-border">
                <Image src={src} alt="" fill sizes="(min-width: 640px) 384px, 100vw" className="object-cover transition hover:scale-[1.02]" />
              </a>
            );
          })}
        </div>
      )}
    </article>
  );
}
