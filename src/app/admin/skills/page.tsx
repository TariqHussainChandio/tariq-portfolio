"use client";

import { CrudManager } from "../_components/crud-manager";

export default function AdminSkillsPage() {
  return (
    <CrudManager
      table="skills"
      title="Skills"
      folder="skills"
      titleField="name"
      subtitle={(r) => `${r.category}${r.level ? ` · level ${r.level}/5` : ""}`}
      order={[{ column: "category" }, { column: "sort_order" }, { column: "name" }]}
      defaults={{ category: "General", published: true, level: null }}
      fields={[
        { name: "name", label: "skill", type: "text", required: true },
        { name: "category", label: "category (e.g. Frontend, Backend, Tools)", type: "text", required: true },
        { name: "level", label: "level 1–5 (optional)", type: "number" },
        { name: "sort_order", label: "sort order", type: "number" },
        { name: "published", label: "published", type: "boolean" },
      ]}
    />
  );
}
