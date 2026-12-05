import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/data";

import { SITE_URL as site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    ...["", "/projects", "/certificates", "/about", "/contact"].map((p) => ({ url: `${site}${p}` })),
    ...projects.map((p) => ({ url: `${site}/projects/${p.slug}`, lastModified: p.updated_at })),
  ];
}
