"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { cn } from "@/lib/cn";

export type ProjectGridItem = { id: string; tech: string[]; card: React.ReactNode };

/** Project cards with technology filter chips; cards animate into their new positions when filtered. */
export function ProjectGrid({ items }: { items: ProjectGridItem[] }) {
  const [filter, setFilter] = useState<string | null>(null);

  // Technologies used by more than one project come first.
  const techs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of items) for (const t of i.tech) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t).slice(0, 12);
  }, [items]);

  const visible = filter ? items.filter((i) => i.tech.includes(filter)) : items;

  return (
    <LayoutGroup>
      {techs.length > 1 && (
        <div role="group" aria-label="Filter projects by technology" className="mb-8 flex flex-wrap gap-2">
          {[null, ...techs].map((t) => {
            const active = filter === t;
            return (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(t)}
                className={cn(
                  "relative rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  active ? "border-transparent text-white" : "border-border bg-surface text-muted hover:border-accent/50 hover:text-fg",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="filter-active"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-linear-to-r from-blue-600 to-sky-600"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="relative">{t ?? "All"}</span>
              </button>
            );
          })}
        </div>
      )}

      <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((i) => (
            <motion.li
              key={i.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              {i.card}
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
