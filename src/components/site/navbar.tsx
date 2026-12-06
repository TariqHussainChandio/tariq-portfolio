"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { NAV_LINKS, isActivePath } from "@/lib/nav";
import { EASE } from "@/components/motion";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function Navbar({ name, avatar }: { name: string; avatar?: string | null }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Scrolling down hides the header, scrolling up brings it back; it always shows near the top.
  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 16);
    const delta = y - scrollY.getPrevious()!;
    if (y < 80 || delta < -4) setHidden(false);
    else if (delta > 4) setHidden(true);
  });

  // Drawer: focus the close button, lock page scroll, close on Escape, and return focus on close.
  useEffect(() => {
    if (!open) return;
    const trigger = menuButton.current;
    closeButton.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow,transform] duration-300",
          hidden && !open && "-translate-y-full",
          scrolled ? "border-border/70 bg-bg/75 shadow-[0_8px_30px_-20px_rgb(0_0_0/0.35)]" : "border-transparent bg-bg/30",
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 transition-[height] duration-300 sm:px-8",
            scrolled ? "h-14" : "h-[4.25rem]",
          )}
        >
          <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-lg font-semibold tracking-tight">
            {avatar ? (
              <span className="relative size-8 overflow-hidden rounded-full bg-surface-2 shadow-md shadow-blue-600/30 ring-2 ring-accent/50 transition-transform group-hover:scale-105">
                <Image src={avatar} alt="" fill sizes="32px" className="object-cover" />
              </span>
            ) : (
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-blue-600 to-sky-600 text-xs font-bold text-white shadow-md shadow-blue-600/30 transition-transform group-hover:rotate-[-6deg] group-hover:scale-105"
              >
                {initials(name)}
              </span>
            )}
            <span>{name}</span>
          </Link>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((n) => {
                const active = isActivePath(pathname, n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative block rounded-full px-4 py-2 text-sm font-medium transition-colors",
                        active ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          aria-hidden
                          className="absolute inset-0 rounded-full border border-accent/20 bg-accent-soft"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{n.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            ref={menuButton}
            type="button"
            className="icon-btn md:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </header>

      {/* Rendered outside the header: its backdrop-filter would otherwise trap position:fixed. */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              key="drawer"
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col border-l border-border bg-surface p-5 shadow-2xl md:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="font-semibold">{name}</span>
                <button ref={closeButton} type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <nav aria-label="Mobile">
                <ul className="space-y-1">
                  {NAV_LINKS.map((n, i) => {
                    const active = isActivePath(pathname, n.href);
                    return (
                      <motion.li
                        key={n.href}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 + i * 0.04, duration: 0.25 }}
                      >
                        <Link
                          href={n.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "block rounded-xl px-4 py-3 text-base font-medium transition-colors",
                            active ? "bg-accent-soft text-accent" : "text-fg-soft hover:bg-surface-2",
                          )}
                        >
                          {n.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
