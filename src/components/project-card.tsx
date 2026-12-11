import Image from "next/image";
import Link from "next/link";
import { ExternalLink, FolderCode } from "lucide-react";
import { fileUrl } from "@/lib/env";
import { BLUR_DATA_URL } from "@/lib/image";
import type { Project } from "@/lib/types";
import { GithubIcon } from "@/components/icons";
import { TechTags } from "@/components/ui";
import { Tilt } from "@/components/tilt";

export function ProjectCard({ project }: { project: Project }) {
  const cover = fileUrl(project.cover_path);
  const href = `/projects/${project.slug}`;

  return (
    <Tilt className="h-full">
      <article className="card glow-card group flex h-full flex-col overflow-hidden hover:-translate-y-1">
        {/* Duplicate of the title link for mouse users; hidden from keyboard and screen readers. */}
        <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-video overflow-hidden bg-surface-2">
          {cover ? (
            <Image
              src={cover}
              alt=""
              fill
              sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-contain transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center bg-linear-to-br from-blue-500/15 via-sky-500/10 to-cyan-400/10">
              <FolderCode className="size-12 text-accent transition-transform duration-500 group-hover:scale-110" aria-hidden />
            </div>
          )}
        </Link>
        <div className="flex flex-1 flex-col gap-4 p-6">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">
              <Link href={href} className="rounded-sm transition-colors hover:text-accent">
                {project.title}
              </Link>
            </h3>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{project.summary}</p>
          </div>
          <TechTags items={project.tech_stack} />
          {(project.live_url || project.repo_url) && (
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  <ExternalLink className="size-4" aria-hidden /> Live Demo
                </a>
              )}
              {project.repo_url && (
                <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                  <GithubIcon width={16} height={16} /> GitHub
                </a>
              )}
            </div>
          )}
        </div>
      </article>
    </Tilt>
  );
}
