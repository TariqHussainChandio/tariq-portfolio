import { Container } from "@/components/ui";

/** Placeholder shown while a page's Supabase content loads. */
export function PageSkeleton({ cards = 6, aspect = "aspect-video" }: { cards?: number; aspect?: string }) {
  return (
    <Container className="py-16 sm:py-20">
      <div role="status" aria-label="Loading">
        <div className="skeleton mb-4 h-1 w-10" />
        <div className="skeleton h-10 w-64 max-w-full" />
        <div className="skeleton mt-4 h-5 w-96 max-w-full" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cards }, (_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className={`skeleton rounded-none ${aspect}`} />
              <div className="space-y-3 p-5">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-2/3" />
                <div className="flex gap-2 pt-2">
                  <div className="skeleton h-6 w-16 rounded-full" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">Loading…</span>
      </div>
    </Container>
  );
}
