const monthYear = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

export function formatMonth(date: string | null | undefined): string {
  if (!date) return "";
  return monthYear.format(new Date(`${date}T00:00:00Z`));
}

export function formatRange(start: string | null, end: string | null): string {
  if (!start) return "";
  return `${formatMonth(start)} — ${end ? formatMonth(end) : "Present"}`;
}
