"use client";

import { useRef, useState } from "react";
import { fileUrl } from "@/lib/env";
import { uploadFile } from "./upload";

type Props = {
  value: string | null;
  onChange: (path: string | null) => void;
  folder: string;
  accept?: string;
};

const isImage = (p: string) => /\.(png|jpe?g|webp|gif|svg)$/i.test(p);

/** Single-file picker with drag & drop. Uploads immediately and reports the storage path. */
export function FileInput({ value, onChange, folder, accept = "image/*,application/pdf" }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  async function handle(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await uploadFile(file, folder));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  const url = fileUrl(value);

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files[0]);
        }}
        className={`flex items-center gap-4 rounded-lg border border-dashed p-3 transition ${drag ? "border-accent bg-accent/5" : "border-border"}`}
      >
        {url && value && isImage(value) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="size-16 shrink-0 rounded object-cover" />
        ) : url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="shrink-0 font-mono text-xs text-accent underline">
            view file
          </a>
        ) : null}
        <div className="flex flex-1 flex-wrap items-center gap-2 text-sm text-muted">
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => ref.current?.click()}>
            {busy ? "uploading…" : value ? "replace" : "choose file"}
          </button>
          {value && (
            <button type="button" className="btn btn-danger" disabled={busy} onClick={() => onChange(null)}>
              remove
            </button>
          )}
          <span className="hidden sm:inline">or drop a file here</span>
        </div>
        <input
          ref={ref}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            handle(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="mt-1 font-mono text-xs text-danger">{error}</p>}
    </div>
  );
}

/** Multi-image gallery picker. */
export function GalleryInput({ value, onChange, folder }: { value: string[]; onChange: (v: string[]) => void; folder: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    try {
      const paths: string[] = [];
      for (const f of Array.from(files)) paths.push(await uploadFile(f, folder));
      onChange([...value, ...paths]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-dashed border-border p-3">
      <div className="flex flex-wrap gap-2">
        {value.map((p, i) => (
          <div key={p} className="group relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fileUrl(p)!} alt="" className="size-20 rounded object-cover" />
            <button
              type="button"
              aria-label="remove image"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute -right-1.5 -top-1.5 hidden size-5 items-center justify-center rounded-full bg-danger text-xs text-black group-hover:flex"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => ref.current?.click()}
          className="flex size-20 items-center justify-center rounded border border-border font-mono text-xs text-muted hover:border-accent hover:text-accent"
        >
          {busy ? "…" : "+ add"}
        </button>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
      {error && <p className="mt-1 font-mono text-xs text-danger">{error}</p>}
    </div>
  );
}
