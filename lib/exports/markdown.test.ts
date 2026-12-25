import { describe, expect, it } from "vitest";
import type { JournalEntry } from "@/lib/types";
import { createJournalMarkdown } from "./markdown";

function makeEntry(overrides: Partial<JournalEntry> = {}): JournalEntry {
  return {
    id: "entry-1",
    user_id: "user-1",
    title: "Тихий ранок",
    content: "  Текст запису.  ",
    mood: "calm",
    tags: ["ранок", "плани"],
    is_pinned: true,
    created_at: "2026-12-25T09:30:00.000Z",
    updated_at: "2026-12-25T09:30:00.000Z",
    ...overrides,
  };
}

describe("createJournalMarkdown", () => {
  it("renders the header and all metadata for an entry", () => {
    const markdown = createJournalMarkdown([makeEntry()]);

    expect(markdown).toContain("# Personal Journal");
    expect(markdown).toContain("Записів: 1");
    expect(markdown).toContain("## Тихий ранок");
    expect(markdown).toMatch(/^- Дата: .+$/m);
    expect(markdown).toContain("- Настрій: 😌 Спокій");
    expect(markdown).toContain("- Закріплено: так");
    expect(markdown).toContain("- Теги: #ранок, #плани");
    expect(markdown).toContain("Текст запису.");
    expect(markdown).not.toContain("  Текст запису.  ");
    expect(markdown).not.toContain("- Фото:");
    expect(markdown.endsWith("---\n")).toBe(true);
  });

  it("uses a fallback title and omits empty optional metadata", () => {
    const markdown = createJournalMarkdown([
      makeEntry({
        title: "   ",
        content: "Запис без назви",
        mood: null,
        tags: [],
        is_pinned: false,
        images: [
          {
            id: "image-1",
            url: "https://example.com/1.webp",
            created_at: "2026-12-25T09:31:00.000Z",
          },
          {
            id: "image-2",
            url: "https://example.com/2.webp",
            created_at: "2026-12-25T09:32:00.000Z",
          },
        ],
      }),
    ]);

    expect(markdown).toContain("## Запис без назви");
    expect(markdown).not.toContain("- Настрій:");
    expect(markdown).not.toContain("- Закріплено:");
    expect(markdown).not.toContain("- Теги:");
    expect(markdown).toContain(
      "- Фото: 2 (не включені у текстовий експорт)",
    );
  });

  it("keeps every entry in order and reports the total count", () => {
    const markdown = createJournalMarkdown([
      makeEntry(),
      makeEntry({
        id: "entry-2",
        title: "Другий запис",
        content: "Ще один день.",
        mood: "happy",
        tags: [],
        is_pinned: false,
      }),
    ]);

    expect(markdown).toContain("Записів: 2");
    expect(markdown).toContain("- Настрій: 😊 Радість");
    expect(markdown.indexOf("## Тихий ранок")).toBeLessThan(
      markdown.indexOf("## Другий запис"),
    );
    expect(markdown.match(/\n---\n/g)).toHaveLength(2);
  });
});
