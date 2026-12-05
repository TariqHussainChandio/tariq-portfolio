"use client";

import { CrudManager } from "../_components/crud-manager";

export default function AdminProjectsPage() {
  return (
    <CrudManager
      table="projects"
      title="Projects"
      folder="projects"
      titleField="title"
      slugFrom="title"
      subtitle={(r) => `/${r.slug} · ${((r.tech_stack as string[]) ?? []).join(", ")}${r.featured ? " · ★ featured" : ""}`}
      order={[{ column: "sort_order" }, { column: "created_at", ascending: false }]}
      fields={[
        { name: "title", label: "title", type: "text", required: true },
        { name: "slug", label: "url slug", type: "text", required: true, help: "lowercase-with-dashes, used in the project URL" },
        { name: "summary", label: "short summary (shown on cards)", type: "textarea" },
        { name: "tech_stack", label: "tech stack (comma separated)", type: "tags" },
        { name: "repo_url", label: "source code URL", type: "url" },
        { name: "live_url", label: "live demo URL", type: "url" },
        { name: "started_on", label: "started", type: "date" },
        { name: "finished_on", label: "finished (empty = ongoing)", type: "date" },
        { name: "cover_path", label: "cover image", type: "file", accept: "image/*" },
        { name: "gallery_paths", label: "screenshots", type: "gallery" },
        { name: "body", label: "full write-up", type: "markdown" },
        { name: "sort_order", label: "sort order (lower = first)", type: "number" },
        { name: "featured", label: "featured on home page", type: "boolean" },
        { name: "published", label: "published (visible on site)", type: "boolean" },
      ]}
    />
  );
}
