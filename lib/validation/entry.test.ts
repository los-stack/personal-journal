import { describe, expect, it } from "vitest";
import { entryFormSchema, parseEntryFormData } from "./entry";

const validInput = {
  title: "  Тихий ранок  ",
  content: "  Текст запису  ",
  mood: "calm" as const,
  tags: [" Ранок ", "ПЛАНИ"],
};

describe("entryFormSchema", () => {
  it("trims fields, normalizes tags and keeps a valid entry", () => {
    const result = entryFormSchema.safeParse(validInput);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data).toEqual({
      title: "Тихий ранок",
      content: "Текст запису",
      mood: "calm",
      tags: ["ранок", "плани"],
    });
  });

  it("turns a blank title into null and allows a missing mood", () => {
    const result = entryFormSchema.safeParse({
      title: "   ",
      content: "Коротка нотатка",
      mood: null,
      tags: [],
    });

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.title).toBeNull();
    expect(result.data.mood).toBeNull();
    expect(result.data.tags).toEqual([]);
  });

  it("rejects empty or overly long content", () => {
    const empty = entryFormSchema.safeParse({
      title: "",
      content: "   ",
      mood: null,
      tags: [],
    });
    expect(empty.success).toBe(false);
    expect(empty.error?.issues[0]?.message).toBe(
      "Напишіть щось перед збереженням",
    );

    const tooLong = entryFormSchema.safeParse({
      title: "",
      content: "а".repeat(10001),
      mood: null,
      tags: [],
    });
    expect(tooLong.success).toBe(false);
    expect(tooLong.error?.issues[0]?.message).toBe(
      "Запис не може бути довшим за 10 000 символів",
    );
  });

  it("rejects an overly long title and an unknown mood", () => {
    const longTitle = entryFormSchema.safeParse({
      ...validInput,
      title: "а".repeat(121),
    });
    expect(longTitle.success).toBe(false);
    expect(longTitle.error?.issues[0]?.message).toBe(
      "Заголовок не може бути довшим за 120 символів",
    );

    const invalidMood = entryFormSchema.safeParse({
      ...validInput,
      mood: "angry",
    });
    expect(invalidMood.success).toBe(false);
  });

  it("rejects duplicate tags after normalization", () => {
    const result = entryFormSchema.safeParse({
      ...validInput,
      tags: ["Ранок", "ранок"],
    });

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some(
        (issue) => issue.message === "Теги не мають повторюватися",
      ),
    ).toBe(true);
  });

  it("enforces the tag limit, length and allowed characters", () => {
    const tooMany = entryFormSchema.safeParse({
      ...validInput,
      tags: ["тег1", "тег2", "тег3", "тег4", "тег5", "тег6"],
    });
    expect(tooMany.success).toBe(false);
    expect(tooMany.error?.issues[0]?.message).toBe(
      "До запису можна додати не більше 5 тегів",
    );

    const tooLong = entryFormSchema.safeParse({
      ...validInput,
      tags: ["а".repeat(25)],
    });
    expect(tooLong.success).toBe(false);
    expect(tooLong.error?.issues[0]?.message).toBe(
      "Тег не може бути довшим за 24 символи",
    );

    const invalidTag = entryFormSchema.safeParse({
      ...validInput,
      tags: ["#тег"],
    });
    expect(invalidTag.success).toBe(false);
    expect(invalidTag.error?.issues[0]?.message).toBe(
      "У тегах дозволені літери, цифри, пробіл, дефіс і _",
    );
  });
});

describe("parseEntryFormData", () => {
  it("parses missing title and mood and repeated tags from FormData", () => {
    const formData = new FormData();
    formData.append("content", "  Запис із форми  ");
    formData.append("tags", "Ранок");
    formData.append("tags", "Дім");

    const result = parseEntryFormData(formData);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data).toEqual({
      title: null,
      content: "Запис із форми",
      mood: null,
      tags: ["ранок", "дім"],
    });
  });

  it("treats an empty mood field as null and rejects an invalid mood", () => {
    const emptyMood = new FormData();
    emptyMood.set("content", "Текст");
    emptyMood.set("mood", "");
    const parsed = parseEntryFormData(emptyMood);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.mood).toBeNull();

    const invalidMood = new FormData();
    invalidMood.set("content", "Текст");
    invalidMood.set("mood", "angry");
    expect(parseEntryFormData(invalidMood).success).toBe(false);
  });
});
