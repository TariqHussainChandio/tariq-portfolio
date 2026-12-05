import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { supabasePublic } from "@/lib/supabase/server";
import type { Certificate, Profile, Project, Skill, TimelineItem } from "@/lib/types";

/** Every public read is tagged "content"; the admin panel invalidates it after each save. */
export const CONTENT_TAG = "content";

function cached() {
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
}

export async function getProfile(): Promise<Profile> {
  "use cache";
  cached();
  const { data, error } = await supabasePublic().from("profile").select("*").eq("id", 1).single();
  if (error) throw error;
  return data as Profile;
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cached();
  const { data, error } = await supabasePublic()
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Project[];
}

export async function getProject(slug: string): Promise<Project | null> {
  "use cache";
  cached();
  const { data, error } = await supabasePublic()
    .from("projects")
    .select("*")
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data as Project | null;
}

export async function getCertificates(): Promise<Certificate[]> {
  "use cache";
  cached();
  const { data, error } = await supabasePublic()
    .from("certificates")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("issued_on", { ascending: false, nullsFirst: false });
  if (error) throw error;
  return data as Certificate[];
}

export async function getSkills(): Promise<Skill[]> {
  "use cache";
  cached();
  const { data, error } = await supabasePublic()
    .from("skills")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return data as Skill[];
}

export async function getTimeline(): Promise<TimelineItem[]> {
  "use cache";
  cached();
  const { data, error } = await supabasePublic()
    .from("timeline")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("start_date", { ascending: false });
  if (error) throw error;
  return data as TimelineItem[];
}
