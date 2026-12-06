import type { Metadata } from "next";

export const SITE_NAME = "Tariq Hussain";
export const SITE_TITLE = "Tariq Hussain — Portfolio";
export const SITE_DESCRIPTION = "Projects, certificates and experience of Tariq Hussain, software developer.";

/** Title, description, canonical URL, Open Graph and Twitter card for one page. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const fullTitle = `${title} · ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, title: fullTitle, description, url: path },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}
