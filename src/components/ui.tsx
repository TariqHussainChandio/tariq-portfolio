import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/motion";

/** Centred page column (max 1152px) with responsive side padding. */
export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}

export function SectionHeading({
  title,
  children,
  action,
  as: Heading = "h2",
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <span aria-hidden className="mb-4 block h-1 w-10 rounded-full bg-linear-to-r from-blue-500 to-cyan-400" />
        <Heading className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</Heading>
        {children && <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{children}</p>}
      </div>
      {action}
    </div>
  );
}

/** A page section: vertical rhythm, centred column and an animated heading. */
export function Section({
  title,
  description,
  action,
  headingAs,
  children,
  className,
  id,
}: {
  title?: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  headingAs?: "h1" | "h2";
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-16 sm:py-20", className)}>
      <Container>
        {title &&
          (headingAs === "h1" ? (
            // Page titles animate with CSS so they are visible before hydration (LCP).
            <div className="fade-up">
              <SectionHeading title={title} action={action} as="h1">
                {description}
              </SectionHeading>
            </div>
          ) : (
            <Reveal>
              <SectionHeading title={title} action={action}>
                {description}
              </SectionHeading>
            </Reveal>
          ))}
        {children}
      </Container>
    </section>
  );
}

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "accent" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-xs font-medium leading-none",
        tone === "accent" ? "border-accent/25 bg-accent-soft text-accent" : "border-border bg-surface-2 text-fg-soft",
      )}
    >
      {children}
    </span>
  );
}

export function TechTags({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
      {items.map((t) => (
        <li key={t}>
          <Badge>{t}</Badge>
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="relative mb-5">
        <div aria-hidden className="absolute inset-0 rounded-full bg-accent/25 blur-2xl" />
        <div className="relative grid size-16 place-items-center rounded-2xl border border-accent/25 bg-accent-soft text-accent">
          <Icon className="size-7" aria-hidden />
        </div>
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-muted">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
