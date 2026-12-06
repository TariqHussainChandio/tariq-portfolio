/**
 * Fixed backdrop behind every page: an aurora glow at the top, a twinkling starfield,
 * drifting colour blobs, a 3D grid floor receding to the horizon, and a fine film grain.
 * Pure CSS (see "Background decoration" in globals.css); it all stops for reduced motion.
 */
export function BackgroundDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="aurora" />
      <div className="stars" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="floor-glow" />
      <div className="grid-floor" />
      <div className="grain" />
    </div>
  );
}
