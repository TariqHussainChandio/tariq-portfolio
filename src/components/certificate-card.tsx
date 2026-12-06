"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { Award, BadgeCheck, Eye, ZoomIn } from "lucide-react";
import { fileUrl } from "@/lib/env";
import { formatMonth } from "@/lib/format";
import { BLUR_DATA_URL } from "@/lib/image";
import type { Certificate } from "@/lib/types";
import { Badge } from "@/components/ui";
import { Lightbox } from "@/components/lightbox";
import { Tilt } from "@/components/tilt";

export function CertificateCard({ cert }: { cert: Certificate }) {
  const thumb = fileUrl(cert.thumbnail_path) ?? (isImage(cert.file_path) ? fileUrl(cert.file_path) : null);
  const file = fileUrl(cert.file_path);
  const [preview, setPreview] = useState(false);
  const closePreview = useCallback(() => setPreview(false), []);
  const alt = `${cert.title} certificate`;

  return (
    <Tilt className="h-full">
      <article className="card glow-card group flex h-full flex-col overflow-hidden hover:-translate-y-1">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
          {thumb ? (
            <>
              <button
                type="button"
                onClick={() => setPreview(true)}
                className="group/img absolute inset-0 cursor-zoom-in rounded-none"
                aria-label={`Preview ${alt}`}
              >
                <Image
                  src={thumb}
                  alt={alt}
                  fill
                  sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA_URL}
                  className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-surface/85 text-fg opacity-0 shadow backdrop-blur transition-opacity group-hover/img:opacity-100 group-focus-visible/img:opacity-100">
                  <ZoomIn className="size-4" aria-hidden />
                </span>
              </button>
              <Lightbox src={thumb} alt={alt} open={preview} onClose={closePreview} />
            </>
          ) : (
            <div className="grid h-full place-items-center bg-linear-to-br from-blue-500/15 to-cyan-400/10">
              <Award className="size-12 text-accent" aria-hidden />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div>
            <Badge tone="accent">{cert.issuer}</Badge>
          </div>
          <h3 className="font-semibold leading-snug tracking-tight">{cert.title}</h3>
          {(cert.issued_on || cert.credential_id) && (
            <div className="space-y-1 text-sm text-muted">
              {cert.issued_on && <p>{formatMonth(cert.issued_on)}</p>}
              {cert.credential_id && <p className="font-mono text-xs">ID: {cert.credential_id}</p>}
            </div>
          )}
          {(file || cert.credential_url) && (
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              {file && (
                <a href={file} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  <Eye className="size-4" aria-hidden /> View
                </a>
              )}
              {cert.credential_url && (
                <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                  <BadgeCheck className="size-4" aria-hidden /> Verify
                </a>
              )}
            </div>
          )}
        </div>
      </article>
    </Tilt>
  );
}

function isImage(path: string | null) {
  return !!path && /\.(png|jpe?g|webp|gif|svg)$/i.test(path);
}
