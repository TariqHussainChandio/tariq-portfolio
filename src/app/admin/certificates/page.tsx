"use client";

import { CrudManager } from "../_components/crud-manager";

export default function AdminCertificatesPage() {
  return (
    <CrudManager
      table="certificates"
      title="Certificates"
      folder="certificates"
      titleField="title"
      subtitle={(r) => `${r.issuer}${r.issued_on ? ` · ${r.issued_on}` : ""}`}
      order={[{ column: "sort_order" }, { column: "issued_on", ascending: false }]}
      fields={[
        { name: "title", label: "certificate title", type: "text", required: true },
        { name: "issuer", label: "issuer (e.g. Coursera, Google)", type: "text", required: true },
        { name: "issued_on", label: "issue date", type: "date" },
        { name: "expires_on", label: "expiry date", type: "date" },
        { name: "credential_id", label: "credential ID", type: "text" },
        { name: "credential_url", label: "verification URL", type: "url", required: true, help: "Link where anyone can verify this certificate" },
        { name: "file_path", label: "certificate file (PDF or image)", type: "file", required: true, accept: "image/*,application/pdf" },
        { name: "thumbnail_path", label: "thumbnail image", type: "file", required: true, accept: "image/*", help: "Preview image shown on the certificates page" },
        { name: "description", label: "description", type: "textarea" },
        { name: "sort_order", label: "sort order (lower = first)", type: "number" },
        { name: "published", label: "published (visible on site)", type: "boolean" },
      ]}
    />
  );
}
