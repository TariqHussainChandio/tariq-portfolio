"use client";

import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { revalidateContent } from "../actions";
import { FileInput, GalleryInput } from "./file-input";
import { removeFiles } from "./upload";

type Row = Record<string, unknown> & { id: string };

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "url" | "date" | "number" | "boolean" | "tags" | "file" | "gallery" | "select";
  required?: boolean;
  options?: { value: string; label: string }[];
  accept?: string;
  help?: string;
  /** Spans the full width of the form grid. */
  wide?: boolean;
};

type Props = {
  table: string;
  title: string;
  fields: FieldDef[];
  /** Field shown as the row title in the list. */
  titleField: string;
  /** Builds the small grey line under each row title. */
  subtitle?: (row: Row) => string;
  /** Storage folder for uploads. */
  folder: string;
  order?: { column: string; ascending?: boolean }[];
  defaults?: Record<string, unknown>;
  /** Auto-fill a slug field from the title field. */
  slugFrom?: string;
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function emptyRecord(fields: FieldDef[], defaults: Record<string, unknown> = {}) {
  const r: Record<string, unknown> = {};
  for (const f of fields) {
    r[f.name] =
      f.type === "boolean" ? false : f.type === "tags" || f.type === "gallery" ? [] : f.type === "number" ? 0 : f.type === "select" ? f.options?.[0]?.value : null;
  }
  return { ...r, ...defaults };
}

export function CrudManager({ table, title, fields, titleField, subtitle, folder, order = [{ column: "created_at" }], defaults, slugFrom }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [original, setOriginal] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const load = useCallback(async () => {
    let q = supabaseBrowser().from(table).select("*");
    for (const o of order) q = q.order(o.column, { ascending: o.ascending ?? true });
    const { data, error } = await q;
    if (error) setError(error.message);
    setRows((data as Row[]) ?? []);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  function notify(text: string) {
    setFlash(text);
    setTimeout(() => setFlash(null), 2500);
  }

  async function afterChange(message: string) {
    await revalidateContent();
    await load();
    notify(message);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    // Browsers can't mark uploads as required, so check every required field here.
    const missing = fields.filter((f) => {
      if (!f.required) return false;
      const v = editing[f.name];
      return v == null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0);
    });
    if (missing.length) {
      setError(`Please fill in: ${missing.map((f) => f.label).join(", ")}`);
      window.scrollTo({ top: 0 });
      return;
    }
    setSaving(true);
    setError(null);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      let v = editing[f.name];
      if (typeof v === "string" && f.type !== "markdown" && f.type !== "textarea") v = v.trim();
      if (v === "" && !f.required) v = null;
      payload[f.name] = v;
    }
    // A slug without its own form field is generated from the title (and kept when editing).
    if (slugFrom && !fields.some((f) => f.name === "slug")) {
      payload.slug = (editing.slug as string) || slugify(String(payload[slugFrom] ?? ""));
    }
    const supabase = supabaseBrowser();
    const { error } = editing.id
      ? await supabase.from(table).update(payload).eq("id", editing.id as string)
      : await supabase.from(table).insert(payload);
    setSaving(false);
    if (error) return setError(error.message);

    // Clean up files that were replaced or removed in this edit.
    if (original) {
      const stale: string[] = [];
      for (const f of fields) {
        if (f.type === "file" && original[f.name] && original[f.name] !== payload[f.name]) stale.push(original[f.name] as string);
        if (f.type === "gallery") {
          const keep = new Set(payload[f.name] as string[]);
          stale.push(...((original[f.name] as string[]) ?? []).filter((p) => !keep.has(p)));
        }
      }
      removeFiles(stale);
    }
    setEditing(null);
    setOriginal(null);
    await afterChange("saved ✓");
  }

  async function remove(row: Row) {
    if (!confirm(`Delete "${String(row[titleField])}"? This cannot be undone.`)) return;
    const { error } = await supabaseBrowser().from(table).delete().eq("id", row.id);
    if (error) return setError(error.message);
    const files: string[] = [];
    for (const f of fields) {
      if (f.type === "file" && row[f.name]) files.push(row[f.name] as string);
      if (f.type === "gallery") files.push(...((row[f.name] as string[]) ?? []));
    }
    removeFiles(files);
    await afterChange("deleted");
  }

  async function togglePublished(row: Row) {
    const { error } = await supabaseBrowser().from(table).update({ published: !row.published }).eq("id", row.id);
    if (error) return setError(error.message);
    await afterChange(row.published ? "unpublished" : "published ✓");
  }

  const set = (name: string, value: unknown) =>
    setEditing((prev) => {
      const next = { ...prev, [name]: value };
      if (slugFrom && name === slugFrom && (!prev?.slug || prev.slug === slugify(String(prev[slugFrom] ?? "")))) {
        next.slug = slugify(String(value ?? ""));
      }
      return next;
    });

  const hasPublished = fields.some((f) => f.name === "published");

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-mono text-2xl font-semibold">{title}</h1>
        {!editing && (
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditing(emptyRecord(fields, defaults));
              setOriginal(null);
            }}
          >
            + new
          </button>
        )}
      </div>

      {flash && <p className="mb-4 font-mono text-sm text-accent">{flash}</p>}
      {error && <p className="mb-4 rounded-lg border border-danger/40 bg-danger/10 p-3 font-mono text-sm text-danger">{error}</p>}

      {editing ? (
        <form onSubmit={save} className="space-y-5 rounded-xl border border-border bg-surface p-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.wide || ["textarea", "markdown", "file", "gallery", "tags"].includes(f.type) ? "sm:col-span-2" : ""}>
                {f.type === "boolean" ? (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={!!editing[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="size-4 accent-(--color-accent)" />
                    {f.label}
                  </label>
                ) : (
                  // File pickers contain buttons, so they must not sit inside a <label>.
                  <FieldWrapper as={f.type === "file" || f.type === "gallery" ? "div" : "label"}>
                    <span className="mb-1.5 block font-mono text-xs text-muted">
                      {f.label}
                      {f.required && <span className="text-danger"> *</span>}
                    </span>
                    <FieldInput field={f} value={editing[f.name]} onChange={(v) => set(f.name, v)} folder={folder} />
                    {f.help && <span className="mt-1 block text-xs text-muted">{f.help}</span>}
                  </FieldWrapper>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-3 border-t border-border pt-4">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "saving…" : "save"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditing(null);
                setOriginal(null);
                setError(null);
              }}
            >
              cancel
            </button>
          </div>
        </form>
      ) : loading ? (
        <p className="font-mono text-sm text-muted">loading…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center font-mono text-sm text-muted">Nothing here yet. Click “+ new”.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{String(row[titleField] ?? "")}</p>
                {subtitle && <p className="truncate text-xs text-muted">{subtitle(row)}</p>}
              </div>
              {hasPublished && (
                <button
                  onClick={() => togglePublished(row)}
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${row.published ? "border-accent/50 text-accent" : "border-border text-muted"}`}
                  title="Toggle visibility on the public site"
                >
                  {row.published ? "published" : "draft"}
                </button>
              )}
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setEditing({ ...row });
                  setOriginal({ ...row });
                  window.scrollTo({ top: 0 });
                }}
              >
                edit
              </button>
              <button className="btn btn-danger" onClick={() => remove(row)}>
                delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FieldWrapper({ as, children }: { as: "div" | "label"; children: React.ReactNode }) {
  return as === "label" ? <label className="block">{children}</label> : <div>{children}</div>;
}

function FieldInput({ field, value, onChange, folder }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; folder: string }) {
  switch (field.type) {
    case "textarea":
      return <textarea className="input resize-y" rows={4} required={field.required} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "markdown":
      return (
        <textarea
          className="input resize-y font-mono text-sm"
          rows={12}
          placeholder="Markdown supported: ## Heading, **bold**, - lists, [links](https://…)"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return <input type="number" className="input" value={(value as number) ?? 0} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />;
    case "date":
      return <input type="date" className="input" required={field.required} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)} />;
    case "url":
      return <input type="url" className="input" placeholder="https://" required={field.required} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "tags":
      return (
        <input
          className="input"
          placeholder="React, TypeScript, Supabase"
          defaultValue={((value as string[]) ?? []).join(", ")}
          onChange={(e) =>
            onChange(
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            )
          }
        />
      );
    case "select":
      return (
        <select className="input" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "file":
      return <FileInput value={(value as string) ?? null} onChange={onChange} folder={folder} accept={field.accept} />;
    case "gallery":
      return <GalleryInput value={(value as string[]) ?? []} onChange={onChange} folder={folder} />;
    default:
      return <input className="input" required={field.required} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}
