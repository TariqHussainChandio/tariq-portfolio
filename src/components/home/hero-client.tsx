"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Tilt } from "@/components/tilt";
import { HeroScene } from "@/components/home/hero-scene";

/** Profile photo inside a 3D orbit scene, with a gradient ring and glow. Tilts toward the mouse and drifts on scroll. */
export function HeroPhoto({ src, alt }: { src: string; alt: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 70]);

  return (
    <motion.div style={reduce ? undefined : { y }} className="relative mx-auto w-52 sm:w-64 lg:w-80">
      <div aria-hidden className="absolute -inset-8 rounded-full bg-linear-to-tr from-blue-600/40 via-sky-500/25 to-cyan-400/30 blur-3xl" />
      <HeroScene className="absolute -inset-[45%]" />
      <Tilt className="rounded-full" max={12}>
        <div className="animate-float relative rounded-full bg-[conic-gradient(from_180deg,#3b82f6,#0ea5e9,#22d3ee,#60a5fa,#3b82f6)] p-[3px] shadow-2xl shadow-blue-900/30">
          <div className="relative aspect-square overflow-hidden rounded-full bg-surface ring-4 ring-bg">
            <Image src={src} alt={alt} fill preload sizes="(min-width: 1024px) 320px, (min-width: 640px) 256px, 208px" className="object-cover" />
          </div>
        </div>
      </Tilt>
    </motion.div>
  );
}
