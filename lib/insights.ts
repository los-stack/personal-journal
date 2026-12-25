import type { JournalEntry } from "@/lib/types";
import {
  formatEntryCount,
  getLocalDateKey,
  moods,
} from "@/components/journal/moods";

export interface ActivityDay {
  date: Date;
  key: string;
  label: string;
  count: number;
  isToday: boolean;
}

export type MoodCount = (typeof moods)[number] & { count: number };

export interface MoodSummary {
  counts: MoodCount[];
  total: number;
  withoutMood: number;
}

export interface ActivitySummary {
  days: ActivityDay[];
  maxCount: number;
  total: number;
  chartLabel: string;
}

function capitalize(value: string) {
  return value.charAt(0).toLocaleUpperCase("uk-UA") + value.slice(1);
}

export function getActivityDays(
  entries: JournalEntry[],
  now = new Date(),
): ActivityDay[] {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const weekday = date
      .toLocaleDateString("uk-UA", { weekday: "short" })
      .replace(".", "");

    return {
      date,
      key: getLocalDateKey(date),
      label: capitalize(weekday),
      count: 0,
      isToday: index === 6,
    };
  });
  const countsByDate = new Map(days.map((day) => [day.key, day]));

  entries.forEach((entry) => {
    const day = countsByDate.get(getLocalDateKey(new Date(entry.created_at)));
    if (day) day.count += 1;
  });

  return days;
}

export function getActivitySummary(
  entries: JournalEntry[],
  now = new Date(),
): ActivitySummary {
  const days = getActivityDays(entries, now);
  const maxCount = Math.max(...days.map((day) => day.count), 1);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const chartLabel = `Кількість записів за останні 7 днів: ${days
    .map(
      (day) =>
        `${day.label}, ${day.date.getDate()} — ${formatEntryCount(day.count)}`,
    )
    .join("; ")}.`;

  return { days, maxCount, total, chartLabel };
}

export function getMonthlyEntryCount(
  entries: JournalEntry[],
  now = new Date(),
) {
  return entries.filter((entry) => {
    const date = new Date(entry.created_at);
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  }).length;
}

export function getMoodCounts(entries: JournalEntry[]): MoodCount[] {
  return moods.map((mood) => ({
    ...mood,
    count: entries.filter((entry) => entry.mood === mood.value).length,
  }));
}

export function getMoodSummary(entries: JournalEntry[]): MoodSummary {
  const counts = getMoodCounts(entries);
  const total = counts.reduce((sum, mood) => sum + mood.count, 0);

  return {
    counts,
    total,
    withoutMood: entries.length - total,
  };
}

export function getTopMood(entries: JournalEntry[]): MoodCount | null {
  const [topMood] = [...getMoodCounts(entries)].sort(
    (a, b) => b.count - a.count,
  );

  return topMood && topMood.count > 0 ? topMood : null;
}
