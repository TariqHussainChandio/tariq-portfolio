import { socialIcons } from "@/components/icons";
import type { Socials } from "@/lib/types";

export function SocialLinks({ socials }: { socials: Socials }) {
  const entries = (Object.keys(socialIcons) as (keyof typeof socialIcons)[]).filter((k) => socials?.[k]);
  if (entries.length === 0) return null;
  return (
    <div className="flex gap-3">
      {entries.map((k) => {
        const Icon = socialIcons[k];
        return (
          <a
            key={k}
            href={socials[k]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={k}
            className="text-muted transition hover:text-accent"
          >
            <Icon />
          </a>
        );
      })}
    </div>
  );
}
