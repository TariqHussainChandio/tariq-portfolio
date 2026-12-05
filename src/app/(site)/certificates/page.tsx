import type { Metadata } from "next";
import { getCertificates } from "@/lib/data";
import { CertificateCard, EmptyState, SectionHeading } from "@/components/cards";

export const metadata: Metadata = { title: "Certificates" };

export default async function CertificatesPage() {
  const certificates = await getCertificates();
  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <SectionHeading cmd="ls ./certificates" title="Certificates">
        Courses, certifications and credentials I&apos;ve earned.
      </SectionHeading>
      {certificates.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c) => (
            <CertificateCard key={c.id} cert={c} />
          ))}
        </div>
      ) : (
        <EmptyState>No certificates published yet.</EmptyState>
      )}
    </section>
  );
}
