import Image from "next/image";
import Link from "next/link";
import { fileUrl } from "@/lib/env";
import { formatMonth } from "@/lib/format";
import type { Certificate, Project } from "@/lib/types";
import { ExternalIcon, FileIcon, GithubIcon } from "@/components/icons";

export function SectionHeading({ cmd, title, children }: { cmd: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <p className="font-mono text-sm text-accent">$ {cmd}</p>
      <h2 className="mt-1 font-mono text-2xl font-semibold sm:text-3xl">{title}</h2>
      {children && <p className="mt-2 max-w-2xl text-muted">{children}</p>}
    </div>
  );
}

export function TechTags({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded border border-border bg-surface-2 px-2 py-0.5 font-mono text-xs text-accent-2">
          {t}
        </li>
      ))}
    </ul>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const cover = fileUrl(project.cover_path);
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition hover:-translate-y-0.5 hover:border-accent/60">
      <Link href={`/projects/${project.slug}`} className="block">
        <div className="relative aspect-[16/9] bg-surface-2">
          {cover ? (
            <Image
              src={cover}
              alt=""
              fill
              sizes="(min-width: 768px) 480px, 100vw"
              className="object-cover opacity-90 transition group-hover:opacity-100"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-3xl text-border">{"</>"}</div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-mono text-lg font-semibold">
          <Link href={`/projects/${project.slug}`} className="hover:text-accent">
            {project.title}
          </Link>
        </h3>
        <p className="flex-1 text-sm text-muted">{project.summary}</p>
        <TechTags items={project.tech_stack} />
        <div className="flex gap-4 pt-1 font-mono text-xs">
          {project.repo_url && (
            <a href={project.repo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-accent">
              <GithubIcon width={14} height={14} /> code
            </a>
          )}
          {project.live_url && (
            <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-accent">
              <ExternalIcon width={14} height={14} /> live
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function CertificateCard({ cert }: { cert: Certificate }) {
  const thumb = fileUrl(cert.thumbnail_path) ?? (isImage(cert.file_path) ? fileUrl(cert.file_path) : null);
  const file = fileUrl(cert.file_path);
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition hover:border-accent/60">
      <div className="relative aspect-[4/3] bg-surface-2">
        {thumb ? (
          <Image src={thumb} alt={`${cert.title} certificate`} fill sizes="(min-width: 768px) 320px, 100vw" className="object-contain p-2" />
        ) : (
          <div className="flex h-full items-center justify-center text-border">
            <FileIcon width={48} height={48} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="font-mono font-semibold leading-snug">{cert.title}</h3>
        <p className="text-sm text-muted">
          {cert.issuer}
          {cert.issued_on && <> · {formatMonth(cert.issued_on)}</>}
        </p>
        {cert.credential_id && <p className="font-mono text-xs text-muted">ID: {cert.credential_id}</p>}
        <div className="mt-auto flex gap-4 pt-2 font-mono text-xs">
          {file && (
            <a href={file} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
              <FileIcon width={14} height={14} /> view
            </a>
          )}
          {cert.credential_url && (
            <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-accent">
              <ExternalIcon width={14} height={14} /> verify
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function isImage(path: string | null) {
  return !!path && /\.(png|jpe?g|webp|gif|svg)$/i.test(path);
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-10 text-center font-mono text-sm text-muted">
      {children}
    </div>
  );
}
