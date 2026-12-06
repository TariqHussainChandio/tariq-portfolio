import { Mail, MapPin } from "lucide-react";
import { getProfile } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { Section } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { ContactForm } from "./contact-form";
import { CopyEmailButton } from "./copy-email";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Get in touch with Tariq Hussain about projects, roles or questions.",
  path: "/contact",
});

export default async function ContactPage() {
  const profile = await getProfile();
  const { github, linkedin } = profile.socials ?? {};

  const rows = [
    github && { icon: GithubIcon, label: "GitHub", value: github.replace(/^https?:\/\/(www\.)?/, ""), href: github },
    linkedin && { icon: LinkedinIcon, label: "LinkedIn", value: linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: linkedin },
  ].filter(Boolean) as { icon: typeof GithubIcon; label: string; value: string; href: string }[];

  return (
    <Section
      title="Get in touch"
      headingAs="h1"
      description={<>Have a project, role or question? Send a message and I&apos;ll get back to you.</>}
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
        <Reveal>
          <aside className="card space-y-5 p-6 lg:sticky lg:top-24">
            {profile.public_email && (
              <div className="flex items-start gap-3">
                <IconTile>
                  <Mail className="size-[18px]" aria-hidden />
                </IconTile>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">Email</p>
                  <a href={`mailto:${profile.public_email}`} className="block break-all font-medium hover:text-accent">
                    {profile.public_email}
                  </a>
                  <CopyEmailButton email={profile.public_email} />
                </div>
              </div>
            )}
            {rows.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-3">
                <IconTile>
                  <Icon width={18} height={18} />
                </IconTile>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="block break-all font-medium hover:text-accent">
                    {value}
                  </a>
                </div>
              </div>
            ))}
            {profile.location && (
              <div className="flex items-start gap-3">
                <IconTile>
                  <MapPin className="size-[18px]" aria-hidden />
                </IconTile>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">Location</p>
                  <p className="font-medium">{profile.location}</p>
                </div>
              </div>
            )}
          </aside>
        </Reveal>
        <Reveal delay={0.08}>
          <ContactForm />
        </Reveal>
      </div>
    </Section>
  );
}

function IconTile({ children }: { children: React.ReactNode }) {
  return <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">{children}</span>;
}
