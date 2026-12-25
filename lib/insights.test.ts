import { describe, expect, it } from "vitest";
import type { JournalEntry } from "@/lib/types";
import {
  getActivityDays,
  getActivitySummary,
  getMonthlyEntryCount,
  getMoodCounts,
  getMoodSummary,
  getTopMood,
} from "./insights";

function makeEntry(createdAt: Date, mood: string | null = "calm"): JournalEntry {
  return {
    id: `entry-${createdAt.toISOString()}`,
    user_id: "user-1",
    title: null,
    content: "Текст запису",
    mood,
    tags: [],
    is_pinned: false,
    created_at: createdAt.toISOString(),
    updated_at: createdAt.toISOString(),
  };
}

const now = new Date(2026, 11, 25, 15, 30, 0, 0);

describe("getActivityDays", () => {
  it("builds seven local days ending today and counts only entries in the window", () => {
    const entries = [
      makeEntry(new Date(2026, 11, 25, 9, 0)),
      makeEntry(new Date(2026, 11, 25, 12, 0), "happy"),
      makeEntry(new Date(2026, 11, 19, 8, 0), "sad"),
      makeEntry(new Date(2026, 11, 18, 23, 59), "calm"),
      makeEntry(new Date(2026, 11, 26, 10, 0), "calm"),
    ];

    const days = getActivityDays(entries, now);

    expect(days).toHaveLength(7);
    expect(days.map((day) => day.count)).toEqual([1, 0, 0, 0, 0, 0, 2]);
    expect(days.map((day) => day.isToday)).toEqual([
      false,
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
    expect(days[0].date.getDate()).toBe(19);
    expect(days[6].date.getDate()).toBe(25);
    expect(days.every((day) => day.label.length > 0)).toBe(true);
    expect(days[0].key).not.toBe(days[1].key);
  });

  it("returns an empty chart when there are no entries", () => {
    const days = getActivityDays([], now);

    expect(days).toHaveLength(7);
    expect(days.every((day) => day.count === 0)).toBe(true);
  });
});

describe("getActivitySummary", () => {
  it("calculates the total, maximum and accessible chart label", () => {
    const entries = [
      makeEntry(new Date(2026, 11, 25, 9, 0)),
      makeEntry(new Date(2026, 11, 25, 12, 0), "happy"),
      makeEntry(new Date(2026, 11, 19, 8, 0), "sad"),
    ];

    const summary = getActivitySummary(entries, now);

    expect(summary.total).toBe(3);
    expect(summary.maxCount).toBe(2);
    expect(summary.chartLabel).toContain(
      "Кількість записів за останні 7 днів:",
    );
    expect(summary.chartLabel).toContain("— 1 запис;");
    expect(summary.chartLabel).toContain("— 2 записи.");
    expect(summary.chartLabel).toContain("— 0 записів;");
  });

  it("keeps the maximum at one when the week has no entries", () => {
    const summary = getActivitySummary([], now);

    expect(summary.total).toBe(0);
    expect(summary.maxCount).toBe(1);
  });
});

describe("getMonthlyEntryCount", () => {
  it("counts only entries from the current month and year", () => {
    const entries = [
      makeEntry(new Date(2026, 11, 1, 0, 0)),
      makeEntry(new Date(2026, 11, 25, 12, 0)),
      makeEntry(new Date(2026, 10, 30, 23, 59)),
      makeEntry(new Date(2025, 11, 15, 12, 0)),
      makeEntry(new Date(2027, 0, 1, 0, 0)),
    ];

    expect(getMonthlyEntryCount(entries, now)).toBe(2);
  });
});

describe("mood summaries", () => {
  const entries = [
    makeEntry(new Date(2026, 11, 25, 9, 0), "calm"),
    makeEntry(new Date(2026, 11, 24, 9, 0), "calm"),
    makeEntry(new Date(2026, 11, 23, 9, 0), "happy"),
    makeEntry(new Date(2026, 11, 22, 9, 0), null),
  ];

  it("returns counts for every mood in the shared mood order", () => {
    const counts = getMoodCounts(entries);

    expect(counts.map((mood) => mood.value)).toEqual([
      "happy",
      "calm",
      "neutral",
      "excited",
      "sad",
      "anxious",
    ]);
    expect(counts.find((mood) => mood.value === "calm")?.count).toBe(2);
    expect(counts.find((mood) => mood.value === "happy")?.count).toBe(1);
    expect(counts.find((mood) => mood.value === "neutral")?.count).toBe(0);
  });

  it("summarizes entries with and without a mood", () => {
    const summary = getMoodSummary(entries);

    expect(summary.total).toBe(3);
    expect(summary.withoutMood).toBe(1);
    expect(summary.counts).toHaveLength(6);
  });

  it("picks the most frequent mood and breaks ties by the shared mood order", () => {
    expect(getTopMood(entries)?.value).toBe("calm");

    const tie = [
      makeEntry(new Date(2026, 11, 25), "sad"),
      makeEntry(new Date(2026, 11, 24), "happy"),
    ];
    expect(getTopMood(tie)?.value).toBe("happy");
  });

  it("returns null when no entry has a mood", () => {
    expect(getTopMood([makeEntry(new Date(2026, 11, 25), null)])).toBeNull();
    expect(getTopMood([])).toBeNull();
  });
});
