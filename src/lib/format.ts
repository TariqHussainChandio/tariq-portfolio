const monthYear = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatMonth(date: string | null | undefined): string {
  if (!date) return "";
  return monthYear.format(new Date(`${date}T00:00:00Z`));
}

export function formatRange(start: string | null, end: string | null): string {
  if (!start) return "";
  return `${formatMonth(start)} — ${end ? formatMonth(end) : "Present"}`;
}

const ACRONYMS = new Set(["AI", "ML", "UI", "UX", "IT", "API", "CS", "BS", "BSCS", "MS", "QA", "AR", "VR", "IOT", "SQL", "AWS"]);
const MINOR_WORDS = new Set(["and", "of", "the", "in", "at", "for", "to", "a", "an", "on", "with", "or"]);

/**
 * Text typed in ALL CAPS (like a headline) reads as shouting; show it in title case.
 * Acronyms stay upper case, small joining words stay lower case. Other text is returned unchanged.
 */
export function tidyCase(text: string): string {
  if (!/[A-Z]/.test(text) || text !== text.toUpperCase()) return text;
  let first = true;
  return text.replace(/[A-Za-z][A-Za-z'.]*/g, (word) => {
    const lower = word.toLowerCase();
    const out = ACRONYMS.has(word) ? word : !first && MINOR_WORDS.has(lower) ? lower : lower[0]!.toUpperCase() + lower.slice(1);
    first = false;
    return out;
  });
}
