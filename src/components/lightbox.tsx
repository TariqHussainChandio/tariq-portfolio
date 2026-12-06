"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/cn";

const noop = () => () => {};

/** Full-screen image preview: click or press the zoom button to zoom, Esc or the backdrop to close. */
export function Lightbox({ src, alt, open, onClose }: { src: string; alt: string; open: boolean; onClose: () => void }) {
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  function close() {
    setZoomed(false);
    onClose();
  }
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  // Focus, scroll lock, Esc to close, Tab kept inside the dialog, focus restored on close.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && dialog.current) {
        const items = dialog.current.querySelectorAll<HTMLElement>("button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={close}
        >
          <div className="absolute right-4 top-4 z-10 flex gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOrigin("50% 50%");
                setZoomed((z) => !z);
              }}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              {zoomed ? <ZoomOut className="size-5" aria-hidden /> : <ZoomIn className="size-5" aria-hidden />}
            </button>
            <button
              ref={closeButton}
              type="button"
              onClick={close}
              aria-label="Close preview"
              className="grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <motion.div
            className="relative h-full max-h-[85vh] w-full max-w-5xl overflow-hidden rounded-xl"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={src}
              alt={alt}
              fill
              sizes="100vw"
              className={cn(
                "object-contain transition-transform duration-300 ease-out",
                zoomed ? "scale-[2.2] cursor-zoom-out" : "cursor-zoom-in",
              )}
              style={{ transformOrigin: origin }}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
                setZoomed((z) => !z);
              }}
            />
          </motion.div>

          <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-sm text-white/75">
            Click the image to zoom · Esc to close
          </p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
