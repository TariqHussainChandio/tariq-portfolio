import { Code2, Cpu, Database, Layers, RotateCw, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { groupSkills } from "@/lib/skills";
import type { Skill } from "@/lib/types";
import { Badge, Section } from "@/components/ui";
import { Stagger, StaggerItem } from "@/components/motion";
import { Tilt } from "@/components/tilt";

const categoryIcons: [RegExp, LucideIcon][] = [
  [/language/i, Code2],
  [/framework|development/i, Layers],
  [/database|backend/i, Database],
  [/tool|platform/i, Wrench],
  [/area|technical|ai|machine/i, Cpu],
];

function iconFor(category: string) {
  return categoryIcons.find(([re]) => re.test(category))?.[1] ?? Sparkles;
}

/** Skills grouped by category as flip cards: the front shows the category, the back its skills. Shared by Home and About. */
export function SkillsSection({ skills, description, className }: { skills: Skill[]; description?: string; className?: string }) {
  const groups = groupSkills(skills);
  if (!groups.length) return null;

  return (
    <Section title="Skills" description={description} className={className}>
      <Stagger as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => {
          const Icon = iconFor(g.category);
          return (
            <StaggerItem as="li" key={g.category} className="h-full">
              {/* Focusable so keyboard users (and a tap on touch screens) can flip it too. */}
              <Tilt className="h-full" max={6}>
                <div tabIndex={0} className="flip h-full outline-offset-4">
                  <div className="flip-inner">
                    {/* Front: category only. Hidden from screen readers, the back has the same title. */}
                    <div aria-hidden className="flip-face card flex min-h-52 flex-col items-center justify-center gap-4 p-6 text-center">
                      <span className="grid size-14 place-items-center rounded-2xl border border-accent/20 bg-accent-soft text-accent">
                        <Icon className="size-7" />
                      </span>
                      <p className="text-lg font-semibold leading-tight tracking-tight">{g.category}</p>
                      <p className="flex items-center gap-1.5 text-xs text-muted">
                        <RotateCw className="size-3.5" /> {g.skills.length} {g.skills.length === 1 ? "skill" : "skills"}
                      </p>
                    </div>

                    {/* Back: category and its skills. */}
                    <div className="flip-face flip-back card glow-card p-6">
                      <div className="mb-4 flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <h3 className="font-semibold leading-tight tracking-tight">{g.category}</h3>
                      </div>
                      <ul className="flex flex-wrap gap-2">
                        {g.skills.map((skill) => (
                          <li key={skill}>
                            <Badge>{skill}</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </Tilt>
            </StaggerItem>
          );
        })}
      </Stagger>
    </Section>
  );
}
