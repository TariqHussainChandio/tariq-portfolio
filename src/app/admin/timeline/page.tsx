"use client";

import { CrudManager } from "../_components/crud-manager";

export default function AdminTimelinePage() {
  return (
    <CrudManager
      table="timeline"
      title="Experience & Education"
      folder="timeline"
      titleField="title"
      subtitle={(r) => `${r.kind} · ${r.organization} · ${r.start_date} → ${r.end_date ?? "present"}`}
      order={[{ column: "start_date", ascending: false }]}
      defaults={{ kind: "work", published: true }}
      fields={[
        {
          name: "kind",
          label: "type",
          type: "select",
          options: [
            { value: "work", label: "Work experience" },
            { value: "education", label: "Education" },
          ],
        },
        { name: "title", label: "role / degree", type: "text", required: true },
        { name: "organization", label: "company / institution", type: "text", required: true },
        { name: "location", label: "location", type: "text" },
        { name: "start_date", label: "start date", type: "date", required: true },
        { name: "end_date", label: "end date (empty = present)", type: "date" },
        { name: "description", label: "description", type: "textarea", help: "optional, shown on the timeline card" },
        { name: "sort_order", label: "sort order", type: "number" },
        { name: "published", label: "published", type: "boolean" },
      ]}
    />
  );
}
