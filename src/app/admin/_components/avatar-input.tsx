"use client";

import { useEffect, useRef, useState } from "react";
import { fileUrl } from "@/lib/env";
import { uploadFile } from "./upload";

const VIEW = 320; // editor viewport, px
const OUT = 800; // saved image, px (square)
const MAX_ZOOM = 4;

type Props = { value: string | null; onChange: (path: string | null) => void; folder: string };

/** Profile photo picker: choose a photo, drag to reposition, zoom, then save a square crop. */
export function AvatarInput({ value, onChange, folder }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string | null>(null); // object URL of the image being edited
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const url = fileUrl(value);

  function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setSource(URL.createObjectURL(file));
  }

  // Re-open the current photo: fetch it so the canvas isn't tainted by a cross-origin image.
  async function adjustCurrent() {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      setSource(URL.createObjectURL(await res.blob()));
    } catch {
      setError("Could not load the current photo. Choose a file instead.");
    } finally {
      setLoading(false);
    }
  }

  function closeEditor() {
    if (source) URL.revokeObjectURL(source);
    setSource(null);
  }

  return (
    <div>
      <div className="flex items-center gap-4 rounded-lg border border-dashed border-border p-3">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="size-16 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-surface-2 font-mono text-xs text-muted">none</span>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => ref.current?.click()}>
            {value ? "replace" : "choose photo"}
          </button>
          {value && (
            <>
              <button type="button" className="btn btn-ghost" disabled={loading} onClick={adjustCurrent}>
                {loading ? "loading…" : "adjust"}
              </button>
              <button type="button" className="btn btn-danger" onClick={() => onChange(null)}>
                remove
              </button>
            </>
          )}
        </div>
        <input
          ref={ref}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <p className="mt-1 font-mono text-xs text-danger">{error}</p>}

      {source && (
        <Editor
          src={source}
          onCancel={closeEditor}
          onSave={async (file) => {
            onChange(await uploadFile(file, folder));
            closeEditor();
          }}
        />
      )}
    </div>
  );
}

function Editor({ src, onCancel, onSave }: { src: string; onCancel: () => void; onSave: (file: File) => Promise<void> }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 }); // image centre relative to viewport centre
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const i = new Image();
    i.onload = () => setImg(i);
    i.onerror = () => setError("Could not read that image.");
    i.src = src;
  }, [src]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  // The image always covers the whole viewport: the offset is clamped to what zoom allows.
  const base = img ? Math.max(VIEW / img.naturalWidth, VIEW / img.naturalHeight) : 1;
  const scale = base * zoom;
  const maxX = img ? Math.max(0, (img.naturalWidth * scale - VIEW) / 2) : 0;
  const maxY = img ? Math.max(0, (img.naturalHeight * scale - VIEW) / 2) : 0;
  const clamp = (v: number, m: number) => Math.min(m, Math.max(-m, v));
  const x = clamp(offset.x, maxX);
  const y = clamp(offset.y, maxY);

  function move(dx: number, dy: number) {
    setOffset({ x: x + dx, y: y + dy });
  }

  async function apply() {
    if (!img) return;
    setBusy(true);
    setError(null);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = OUT;
      const ctx = canvas.getContext("2d")!;
      const r = OUT / VIEW;
      const w = img.naturalWidth * scale * r;
      const h = img.naturalHeight * scale * r;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, OUT / 2 + x * r - w / 2, OUT / 2 + y * r - h / 2, w, h);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.92));
      if (!blob) throw new Error("Could not create the image.");
      await onSave(new File([blob], "profile-photo.jpg", { type: "image/jpeg" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      setBusy(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Adjust profile photo" className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-surface p-5">
        <div>
          <h2 className="font-mono text-sm text-accent">adjust photo</h2>
          <p className="mt-1 text-xs text-muted">Drag to reposition, use the slider to zoom. The circle is what visitors will see.</p>
        </div>

        <div
          tabIndex={0}
          aria-label="Photo position. Use arrow keys to move, plus and minus to zoom."
          className="relative mx-auto touch-none select-none overflow-hidden rounded-lg bg-black outline-offset-4"
          style={{ width: VIEW, height: VIEW, cursor: "grab", maxWidth: "100%" }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, ox: x, oy: y };
          }}
          onPointerMove={(e) => {
            if (drag.current) setOffset({ x: drag.current.ox + e.clientX - drag.current.x, y: drag.current.oy + e.clientY - drag.current.y });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const step = 12;
            if (e.key === "ArrowLeft") move(step, 0);
            else if (e.key === "ArrowRight") move(-step, 0);
            else if (e.key === "ArrowUp") move(0, step);
            else if (e.key === "ArrowDown") move(0, -step);
            else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(MAX_ZOOM, z + 0.1));
            else if (e.key === "-") setZoom((z) => Math.max(1, z - 0.1));
            else return;
            e.preventDefault();
          }}
        >
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              draggable={false}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
              style={{
                width: img.naturalWidth,
                height: img.naturalHeight,
                transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`,
              }}
            />
          )}
          {/* Circle guide: everything outside it is dimmed. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_999px_rgb(0_0_0/0.55)] ring-2 ring-white/70" />
        </div>

        <label className="flex items-center gap-3 font-mono text-xs text-muted">
          zoom
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1 accent-(--color-accent)"
          />
        </label>

        {error && <p className="font-mono text-xs text-danger">{error}</p>}
        <div className="flex gap-3">
          <button type="button" className="btn btn-primary" disabled={!img || busy} onClick={apply}>
            {busy ? "saving…" : "use this photo"}
          </button>
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={onCancel}>
            cancel
          </button>
        </div>
      </div>
    </div>
  );
}
