import { Mail } from "lucide-react";
import { socialIcons } from "@/components/icons";
import { cn } from "@/lib/cn";
import type { Socials } from "@/lib/types";

/** Icon links for each social profile that is set, plus an optional email link. */
export function SocialLinks({ socials, email, className }: { socials: Socials; email?: string | null; className?: string }) {
  const entries = (Object.keys(socialIcons) as (keyof typeof socialIcons)[]).filter((k) => socials?.[k]);
  if (entries.length === 0 && !email) return null;
  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {entries.map((k) => {
        const { icon: Icon, label } = socialIcons[k];
        return (
          <li key={k}>
            <a href={socials[k]} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="icon-btn">
              <Icon width={19} height={19} />
            </a>
          </li>
        );
      })}
      {email && (
        <li>
          <a href={`mailto:${email}`} aria-label="Email" title="Email" className="icon-btn">
            <Mail className="size-[19px]" aria-hidden />
          </a>
        </li>
      )}
    </ul>
  );
}
