export const moods = [
  { value: "happy", label: "Радість", emoji: "😊" },
  { value: "calm", label: "Спокій", emoji: "😌" },
  { value: "neutral", label: "Нейтрально", emoji: "😐" },
  { value: "excited", label: "Схвильований", emoji: "🤩" },
  { value: "sad", label: "Сум", emoji: "😢" },
  { value: "anxious", label: "Тривога", emoji: "😰" },
] as const;

export type MoodValue = (typeof moods)[number]["value"];

export function getMood(mood: string | null | undefined) {
  return moods.find((option) => option.value === mood);
}

export function getMoodClass(mood: string | null | undefined) {
  return getMood(mood) ? `mood-${mood}` : "mood-none";
}

export function formatEntryCount(count: number) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return `${count} записів`;
  if (lastDigit === 1) return `${count} запис`;
  if (lastDigit >= 2 && lastDigit <= 4) return `${count} записи`;
  return `${count} записів`;
}

export function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatEntryDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const dateLabel = date
    .toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
      ...(date.getFullYear() !== now.getFullYear()
        ? { year: "numeric" }
        : {}),
    })
    .replace(/\s*р\.$/, "");
  const timeLabel = date.toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateLabel} · ${timeLabel}`;
}
