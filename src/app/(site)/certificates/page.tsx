import { Award } from "lucide-react";
import { getCertificates } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { EmptyState, Section } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { CertificateCard } from "@/components/certificate-card";

export const metadata = pageMetadata({
  title: "Certificates",
  description: "Courses, certifications and credentials earned by Tariq Hussain.",
  path: "/certificates",
});

export default async function CertificatesPage() {
  const certificates = await getCertificates();
  return (
    <Section title="Certificates" headingAs="h1" description={<>Courses, certifications and credentials I&apos;ve earned.</>}>
      {certificates.length ? (
        <Stagger as="ul" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c) => (
            <StaggerItem as="li" key={c.id}>
              <CertificateCard cert={c} />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <Reveal>
          <EmptyState icon={Award} title="Certificates coming soon">
            No certificates published yet.
          </EmptyState>
        </Reveal>
      )}
    </Section>
  );
}
