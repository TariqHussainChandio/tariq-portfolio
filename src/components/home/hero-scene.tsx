"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * WebGL scene behind the hero photo: tilted orbit rings with glowing satellites,
 * a few floating wireframe shapes and a particle cloud. It leans toward the mouse.
 *
 * three.js is imported lazily, so it never delays the first paint. The scene pauses
 * when off-screen or in a background tab, shows a single still frame for reduced motion,
 * and simply renders nothing if WebGL is unavailable.
 */
export function HeroScene({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let cleanup = () => {};
    let cancelled = false;

    import("three").then((THREE) => {
      if (cancelled) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
      } catch {
        return; // No WebGL: the photo and its CSS glow are still there.
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
      host.appendChild(renderer.domElement);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const render = () => renderer.render(scene, camera);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
      camera.position.z = 6.8; // far enough that the outer ring never clips the canvas edge when the scene leans

      const root = new THREE.Group();
      scene.add(root);

      const accent = new THREE.Color();
      const accent2 = new THREE.Color();
      const lineMats: InstanceType<typeof THREE.LineBasicMaterial>[] = [];
      const satMats: InstanceType<typeof THREE.MeshBasicMaterial>[] = [];
      let pointMat: InstanceType<typeof THREE.PointsMaterial>;

      // Orbit rings: tilted circles around the photo, each with a satellite.
      const rings = [
        { r: 1.75, tilt: [1.2, 0.25, 0], speed: 0.5 },
        { r: 2.1, tilt: [1.35, -0.6, 0.3], speed: -0.35 },
        { r: 2.45, tilt: [1.05, 0.7, -0.4], speed: 0.25 },
      ].map(({ r, tilt, speed }, i) => {
        const group = new THREE.Group();
        group.rotation.set(tilt[0]!, tilt[1]!, tilt[2]!);
        const pts = Array.from({ length: 129 }, (_, k) => {
          const a = (k / 128) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
        });
        const mat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 });
        lineMats.push(mat);
        group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));

        const satMat = new THREE.MeshBasicMaterial();
        satMats.push(satMat);
        const sat = new THREE.Mesh(new THREE.SphereGeometry(0.07 + i * 0.012, 16, 16), satMat);
        group.add(sat);
        root.add(group);
        return { group, sat, r, speed, phase: i * 2.1 };
      });

      // Floating wireframe shapes around the edges, for depth.
      const shapes = [
        { geo: new THREE.IcosahedronGeometry(0.32, 0), pos: [-2.05, 1.55, -0.6] },
        { geo: new THREE.OctahedronGeometry(0.26, 0), pos: [2.1, -1.45, 0.4] },
        { geo: new THREE.TorusGeometry(0.2, 0.07, 8, 24), pos: [1.95, 1.7, -0.9] },
        { geo: new THREE.TetrahedronGeometry(0.24, 0), pos: [-1.9, -1.75, 0.2] },
      ].map(({ geo, pos }) => {
        const baseY = pos[1]!;
        const mat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.8 });
        lineMats.push(mat);
        const mesh = new THREE.LineSegments(new THREE.EdgesGeometry(geo), mat);
        geo.dispose();
        mesh.position.set(pos[0]!, baseY, pos[2]!);
        root.add(mesh);
        return { mesh, baseY };
      });

      // Particle cloud in a thick spherical shell.
      let particles: InstanceType<typeof THREE.Points>;
      {
        const count = 700;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const r = 1.6 + Math.random() * 1.6;
          const t = Math.random() * Math.PI * 2;
          const p = Math.acos(2 * Math.random() - 1);
          positions.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)], i * 3);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        pointMat = new THREE.PointsMaterial({ size: 0.03, transparent: true, opacity: 0.75, sizeAttenuation: true, depthWrite: false });
        particles = new THREE.Points(geo, pointMat);
        root.add(particles);
      }

      // Colours come from the CSS tokens, so the scene matches the page.
      {
        const css = getComputedStyle(document.documentElement);
        accent.set(css.getPropertyValue("--accent").trim() || "#60a5fa");
        accent2.set(css.getPropertyValue("--accent-2").trim() || "#67e8f9");
        lineMats.forEach((m, i) => {
          m.color.copy(i % 2 ? accent2 : accent);
          m.blending = THREE.AdditiveBlending;
        });
        satMats.forEach((m, i) => m.color.copy(i % 2 ? accent : accent2));
        pointMat.color.copy(accent2);
      }

      // Size the canvas to its box.
      function resize() {
        const { width, height } = host!.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (reduce) render();
      }
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      // Lean toward the mouse.
      const target = { x: 0, y: 0 };
      function onPointer(e: PointerEvent) {
        target.y = (e.clientX / window.innerWidth - 0.5) * 0.7;
        target.x = (e.clientY / window.innerHeight - 0.5) * 0.45;
      }

      let frame = 0;
      let last = 0;
      let t = 0;
      let visible = true;

      function tick() {
        frame = requestAnimationFrame(tick);
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        t += dt;
        for (const ring of rings) {
          const a = ring.phase + t * ring.speed;
          ring.sat.position.set(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0);
          ring.group.rotation.z += dt * ring.speed * 0.15;
        }
        shapes.forEach(({ mesh, baseY }, i) => {
          mesh.rotation.x += dt * (0.3 + i * 0.1);
          mesh.rotation.y += dt * (0.4 - i * 0.05);
          mesh.position.y = baseY + Math.sin(t * 0.8 + i) * 0.11; // same bob at any frame rate
        });
        particles.rotation.y = t * 0.04;
        root.rotation.x += (target.x - root.rotation.x) * 0.05;
        root.rotation.y += (target.y - root.rotation.y) * 0.05;
        render();
      }

      function start() {
        if (!frame && visible && !document.hidden) {
          last = performance.now();
          tick();
        }
      }
      function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      const onVisibility = () => (document.hidden ? stop() : start());

      resize();
      let io: IntersectionObserver | undefined;
      if (reduce) {
        for (const ring of rings) ring.sat.position.set(Math.cos(ring.phase) * ring.r, Math.sin(ring.phase) * ring.r, 0);
        render();
      } else {
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        io = new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          if (visible) start();
          else stop();
        });
        io.observe(host);
        start();
      }

      cleanup = () => {
        stop();
        io?.disconnect();
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVisibility);
        scene.traverse((obj) => {
          const o = obj as { geometry?: { dispose(): void }; material?: { dispose(): void } };
          o.geometry?.dispose();
          o.material?.dispose();
        });
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return <div ref={ref} aria-hidden className={cn("pointer-events-none", className)} />;
}
