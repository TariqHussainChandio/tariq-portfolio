/**
 * Public URL of the site. On Vercel this follows the project's production domain automatically
 * (VERCEL_PROJECT_PRODUCTION_URL is set by Vercel at build time), so renaming the domain needs no config change.
 */
export const SITE_URL = (
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000")
).replace(/\/$/, "");
