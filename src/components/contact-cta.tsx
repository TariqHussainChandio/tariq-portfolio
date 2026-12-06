import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui";
import { Reveal } from "@/components/motion";

/** Closing "Let's work together" banner with a button to the contact page. Used on Home and About. */
export function ContactCta() {
  return (
    <Container className="py-12 sm:py-16">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-linear-to-br from-blue-600/15 via-sky-600/10 to-cyan-500/10 px-6 py-12 text-center sm:px-12 sm:py-16">
          <div aria-hidden className="absolute -right-20 -top-20 size-64 rounded-full bg-blue-500/20 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -left-16 size-64 rounded-full bg-cyan-400/15 blur-3xl" />
          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Let&apos;s work together</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-lg text-muted">
            Have a project, role or question? Send a message and I&apos;ll get back to you.
          </p>
          <Link href="/contact" className="btn btn-primary group relative mt-8">
            Contact me <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Reveal>
    </Container>
  );
}
