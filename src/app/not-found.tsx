import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BackgroundDecor } from "@/components/site/background";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <BackgroundDecor />
      <div className="fade-up relative mb-6">
        <div aria-hidden className="absolute inset-0 rounded-full bg-accent/30 blur-3xl" />
        <div className="animate-float relative grid size-20 place-items-center rounded-3xl border border-accent/25 bg-accent-soft text-accent">
          <Compass className="size-9" aria-hidden />
        </div>
      </div>
      <p className="fade-up text-gradient text-7xl font-extrabold tracking-tight sm:text-8xl" style={{ "--delay": "60ms" } as React.CSSProperties}>
        404
      </p>
      <h1 className="fade-up mt-4 text-2xl font-bold tracking-tight sm:text-3xl" style={{ "--delay": "120ms" } as React.CSSProperties}>
        Page not found
      </h1>
      <p className="fade-up mt-3 max-w-md text-muted" style={{ "--delay": "180ms" } as React.CSSProperties}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="fade-up mt-8 flex flex-wrap justify-center gap-3" style={{ "--delay": "240ms" } as React.CSSProperties}>
        <Link href="/" className="btn btn-primary">
          <ArrowLeft className="size-4" aria-hidden /> Back home
        </Link>
        <Link href="/projects" className="btn btn-ghost">
          View Projects
        </Link>
      </div>
    </main>
  );
}
