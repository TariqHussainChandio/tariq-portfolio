import type { Metadata } from "next";
import { getProfile } from "@/lib/data";
import { SectionHeading } from "@/components/cards";
import { SocialLinks } from "@/components/social-links";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const profile = await getProfile();
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-5 py-16 md:grid-cols-[1fr_1.3fr]">
      <div>
        <SectionHeading cmd="./send-message.sh" title="Get in touch">
          Have a project, role or question? Send a message and I&apos;ll get back to you.
        </SectionHeading>
        {profile.public_email && (
          <p className="font-mono text-sm">
            <span className="text-muted">email:</span>{" "}
            <a href={`mailto:${profile.public_email}`} className="text-accent hover:underline">
              {profile.public_email}
            </a>
          </p>
        )}
        <div className="mt-6">
          <SocialLinks socials={profile.socials} />
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
