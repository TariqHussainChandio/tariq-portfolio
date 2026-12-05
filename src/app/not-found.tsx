import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid-bg flex min-h-screen flex-col items-center justify-center gap-4 px-5 text-center font-mono">
      <p className="text-6xl font-bold text-accent">404</p>
      <p className="text-muted">bash: page: command not found</p>
      <Link href="/" className="btn btn-ghost mt-2">
        cd ~
      </Link>
    </div>
  );
}
