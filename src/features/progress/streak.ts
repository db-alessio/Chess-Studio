export type StreakStatus = "accesa" | "da-salvare" | "spenta";

export type StreakResult = {
  current: number;
  best: number;
  status: StreakStatus;
};

function datePartsInRome(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: value("year"), month: value("month"), day: value("day") };
}

function romeDateKey(date: Date): string {
  const { year, month, day } = datePartsInRome(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function shiftDateKey(key: string, offset: number): string {
  const [year, month, day] = key.split("-").map(Number);
  if (!year || !month || !day) return key;
  const date = new Date(Date.UTC(year, month - 1, day + offset));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function calculateStreak(
  days: readonly string[],
  now: Date = new Date(),
): StreakResult {
  const validDays = new Set(
    days
      .map((day) => /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null)
      .filter((day): day is string => day !== null),
  );

  let best = 0;
  let run = 0;
  let previous: string | null = null;
  const sorted = [...validDays].sort();
  for (const day of sorted) {
    run = previous && shiftDateKey(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }

  const today = romeDateKey(now);
  let anchor: string | null = null;
  let status: StreakStatus = "spenta";

  if (validDays.has(today)) {
    anchor = today;
    status = "accesa";
  } else {
    const yesterday = shiftDateKey(today, -1);
    if (validDays.has(yesterday)) {
      anchor = yesterday;
      status = "da-salvare";
    }
  }

  let current = 0;
  if (anchor) {
    let cursor = anchor;
    while (validDays.has(cursor)) {
      current += 1;
      cursor = shiftDateKey(cursor, -1);
    }
  }

  return { current, best, status };
}
