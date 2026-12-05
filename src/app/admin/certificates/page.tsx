"use client";

import { CrudManager } from "../_components/crud-manager";

export default function AdminCertificatesPage() {
  return (
    <CrudManager
      table="certificates"
      title="Certificates"
      folder="certificates"
      titleField="title"
      subtitle={(r) => String(r.issuer)}
      order={[{ column: "created_at", ascending: true }]}
      fields={[
        { name: "title", label: "certificate title", type: "text", required: true },
        { name: "issuer", label: "issuer (e.g. Coursera, Google)", type: "text", required: true },
        { name: "credential_url", label: "verification URL (optional)", type: "url", wide: true },
        { name: "file_path", label: "certificate file (PDF or image)", type: "file", required: true, accept: "image/*,application/pdf" },
        { name: "thumbnail_path", label: "thumbnail image (optional)", type: "file", accept: "image/*" },
      ]}
    />
  );
}
