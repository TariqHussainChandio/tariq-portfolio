import type { Skill } from "@/lib/types";

export type SkillGroup = { category: string; skills: string[] };

/**
 * Groups skills by category, with each skill as its own item.
 * Supports both one skill per row (name = "Python", category = "Programming Languages")
 * and one row per category with a comma-separated list (name = "Programming Languages",
 * category = "Python, JavaScript, ...").
 */
export function groupSkills(skills: Skill[]): SkillGroup[] {
  const groups = new Map<string, string[]>();
  for (const s of skills) {
    const listInCategory = s.category.includes(",") && !s.name.includes(",");
    const title = (listInCategory ? s.name : s.category).trim();
    const items = splitList(listInCategory ? s.category : s.name);
    groups.set(title, [...(groups.get(title) ?? []), ...items]);
  }
  return [...groups].map(([category, items]) => ({ category, skills: [...new Set(items)] }));
}

function splitList(value: string) {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}
