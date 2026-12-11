import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
import { getProject, getProjects } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { formatRange } from "@/lib/format";
import { BLUR_DATA_URL } from "@/lib/image";
import { pageMetadata } from "@/lib/seo";
import { Container, TechTags } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { GithubIcon } from "@/components/icons";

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
  const meta = pageMetadata({ title: project.title, description: project.summary, path: `/projects/${project.slug}` });
  return cover ? { ...meta, openGraph: { ...meta.openGraph, images: [cover] } } : meta;
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER) notFound();
  const project = await getProject(slug);
  if (!project) notFound();

  const cover = fileUrl(project.cover_path);
  const dates = formatRange(project.started_on, project.finished_on);

  return (
    <Container className="max-w-4xl py-12 sm:py-16">
      <article>
        <Link href="/projects" className="group inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted transition-colors hover:text-accent">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden /> Back to projects
        </Link>

        <Reveal className="mt-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{project.title}</h1>
          {dates && (
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted">
              <CalendarDays className="size-4" aria-hidden /> {dates}
            </p>
          )}
          <p className="mt-5 text-lg leading-relaxed text-fg-soft">{project.summary}</p>
          <div className="mt-5">
            <TechTags items={project.tech_stack} />
          </div>
          {(project.live_url || project.repo_url) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <ExternalLink className="size-4" aria-hidden /> Live Demo
                </a>
              )}
              {project.repo_url && (
                <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <GithubIcon width={16} height={16} /> GitHub
                </a>
              )}
            </div>
          )}
        </Reveal>

        {cover && (
          <div className="card mt-10 overflow-hidden bg-surface-2">
            <Image
              src={cover}
              alt={project.title}
              width={0}
              height={0}
              preload
              sizes="(min-width: 896px) 832px, 100vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="h-auto w-full"
            />
          </div>
        )}

        {project.body && (
          <Reveal className="prose-dev mt-10 text-[1.05rem]">
            <ReactMarkdown>{project.body}</ReactMarkdown>
          </Reveal>
        )}

        {project.gallery_paths.length > 0 && (
          <Stagger as="ul" className="mt-12 grid gap-4 sm:grid-cols-2">
            {project.gallery_paths.map((p, i) => {
              const src = fileUrl(p)!;
              return (
                <StaggerItem as="li" key={p}>
                  <a
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card group block self-start overflow-hidden bg-surface-2"
                    aria-label={`Open screenshot ${i + 1} of ${project.title}`}
                  >
                    <Image
                      src={src}
                      alt={`${project.title} screenshot ${i + 1}`}
                      width={0}
                      height={0}
                      sizes="(min-width: 640px) 416px, 100vw"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                      className="h-auto w-full transition-transform duration-500 group-hover:scale-105"
                    />
                  </a>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </article>
    </Container>
  );
}
