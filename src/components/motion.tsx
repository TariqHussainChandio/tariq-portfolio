"use client";

import { MotionConfig, motion, type Variants } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Turns off transform/layout animations for visitors who prefer reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const tags = {
  div: motion.div,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  section: motion.section,
} as const;
type Tag = keyof typeof tags;

/** Fades its content in, rising and tilting up from below in 3D, the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0, as = "div" }: { children: React.ReactNode; className?: string; delay?: number; as?: Tag }) {
  const Comp = tags[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 24, rotateX: 14 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      style={{ transformPerspective: 1000, transformOrigin: "50% 100%" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 28, rotateX: 18, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: { duration: 0.55, ease: EASE },
  },
};

/** Reveals its <StaggerItem> children one after another when scrolled into view. */
export function Stagger({ children, className, as = "div" }: { children: React.ReactNode; className?: string; as?: Tag }) {
  const Comp = tags[as] as typeof motion.div;
  return (
    <Comp className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = "div" }: { children: React.ReactNode; className?: string; as?: Tag }) {
  const Comp = tags[as] as typeof motion.div;
  return (
    <Comp className={className} variants={item} style={{ transformPerspective: 1000, transformOrigin: "50% 100%" }}>
      {children}
    </Comp>
  );
}
