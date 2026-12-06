"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/cn";

const SPRING = { stiffness: 220, damping: 22, mass: 0.6 };

/**
 * Tilts its content in 3D toward the mouse.
 * Mouse only: touch and pen are left alone, and it does nothing for reduced motion.
 */
export function Tilt({
  children,
  className,
  max = 7,
}: {
  children: React.ReactNode;
  className?: string;
  /** Largest tilt in degrees. */
  max?: number;
}) {
  const reduce = useReducedMotion();
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const box = useRef<DOMRect | null>(null);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = (box.current ??= e.currentTarget.getBoundingClientRect());
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 2 * max);
    rotateX.set(-(py - 0.5) * 2 * max);
  }

  function reset() {
    box.current = null;
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      className={cn("relative rounded-2xl", className)}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
}
