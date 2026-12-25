"use client";

import { useCallback, useMemo, useState } from "react";
import useSWR from "swr";
import type { DateRange } from "react-day-picker";
import { uk } from "date-fns/locale";
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronDown,
  Download,
  FileText,
  Plus,
  Printer,
  Search,
  X,
} from "lucide-react";
import { AppShell } from "./app-shell";
import { EntryEditor } from "./entry-editor";
import { EntryList } from "./entry-list";
import { getEntries } from "@/lib/actions";
import { useMounted } from "@/lib/use-mounted";
import type { JournalEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { FormMessage } from "@/components/ui/form-message";
import { createJournalMarkdown } from "@/lib/exports/markdown";
import { createJournalPrintHtml } from "@/lib/exports/print";
import { cn } from "@/lib/utils";
import {
  formatEntryCount,
  getLocalDateKey,
  getMood,
  getMoodClass,
  moods,
} from "./moods";

function capitalize(value: string) {
  return value.charAt(0).toLocaleUpperCase("uk-UA") + value.slice(1);
}

function formatShortDate(date: Date) {
  return date
    .toLocaleDateString("uk-UA", { day: "numeric", month: "short" })
    .replace(/\s*р\.$/, "");
}

function formatDateRangeLabel(range: DateRange | undefined) {
  if (!range?.from) return "Дата";
  if (!range.to) return formatShortDate(range.from);
  return `${formatShortDate(range.from)} – ${formatShortDate(range.to)}`;
}

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return "Доброго ранку";
  if (hour >= 12 && hour < 18) return "Доброго дня";
  if (hour >= 18) return "Доброго вечора";
  return "Доброї ночі";
}

function formatDateKicker(date: Date) {
  const weekday = date.toLocaleDateString("uk-UA", { weekday: "long" });
  const datePart = date
    .toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .replace(/\s*р\.$/, "");

  return `${capitalize(weekday)} · ${datePart}`;
}

function WeekStrip({
  now,
  entries,
}: {
  now: Date;
  entries: JournalEntry[];
}) {
  const entriesByDate = new Map<string, JournalEntry[]>();
  entries.forEach((entry) => {
    const key = getLocalDateKey(new Date(entry.created_at));
    const dayEntries = entriesByDate.get(key) ?? [];
    dayEntries.push(entry);
    entriesByDate.set(key, dayEntries);
  });

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const mondayOffset = (today.getDay() + 6) % 7;
  const todayKey = getLocalDateKey(today);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - mondayOffset + index);
    const key = getLocalDateKey(date);

    return {
      key,
      date,
      entries: entriesByDate.get(key) ?? [],
      isToday: key === todayKey,
    };
  });

  return (
    <section
      aria-label="Активність за тиждень"
      className="mt-5 grid grid-cols-7 gap-1 sm:gap-2"
    >
      {days.map((day) => {
        const weekday = capitalize(
          day.date
            .toLocaleDateString("uk-UA", { weekday: "short" })
            .replace(".", ""),
        );
        const count = day.entries.length;
        const dateLabel = day.date.toLocaleDateString("uk-UA", {
          day: "numeric",
          month: "long",
        });

        return (
          <div
            key={day.key}
            aria-label={`${capitalize(
              day.date.toLocaleDateString("uk-UA", { weekday: "long" }),
            )}, ${dateLabel}${day.isToday ? ", сьогодні" : ""}: ${
              count > 0 ? formatEntryCount(count) : "записів немає"
            }`}
            className={cn(
              "min-w-0 border-t-2 px-1 pb-2 pt-2 sm:px-2.5 sm:pb-2.5 sm:pt-2.5",
              day.isToday
                ? "rounded-b-[10px] border-primary bg-card shadow-paper"
                : "border-border",
            )}
          >
            <div
              className={cn(
                "truncate font-mono text-[9px] font-medium uppercase tracking-[0.1em] sm:text-[9.5px]",
                day.isToday ? "text-primary" : "text-muted-foreground",
              )}
            >
              {weekday}
              {day.isToday && (
                <span className="hidden xl:inline"> · сьогодні</span>
              )}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                className={cn(
                  "text-[19px] font-semibold leading-none tracking-[-0.02em] tabular-nums sm:text-[22px]",
                  day.isToday ? "text-foreground" : "text-foreground/85",
                )}
              >
                {day.date.getDate()}
              </span>
              {count > 0 && (
                <>
                  <span className="hidden truncate text-[10.5px] text-muted-foreground sm:inline">
                    {formatEntryCount(count)}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground sm:hidden">
                    {count}
                  </span>
                </>
              )}
            </div>
            <div
              aria-hidden="true"
              className="mt-1.5 flex h-1.5 items-center gap-[3px] overflow-hidden"
            >
              {day.entries.slice(0, 5).map((entry) => (
                <span
                  key={entry.id}
                  className={cn(
                    "mood-dot size-[6px] shrink-0 rounded-full",
                    getMoodClass(entry.mood),
                  )}
                />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function WeekStripSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-5 grid grid-cols-7 gap-1 sm:gap-2"
    >
      {Array.from({ length: 7 }, (_, index) => (
        <div
          key={index}
          className="border-t-2 border-border px-1.5 pb-2 pt-2.5 sm:px-2.5"
        >
          <Skeleton className="h-2.5 w-8 rounded-[4px]" />
          <Skeleton className="mt-2 h-5 w-6 rounded-[4px]" />
          <Skeleton className="mt-2 h-1.5 w-10 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function EntryListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Завантаження записів"
      className="space-y-3"
    >
      <span className="sr-only">Завантаження записів…</span>
      {[0, 1, 2].map((index) => (
        <div key={index} className="paper-panel px-5 py-5 sm:px-7">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-3 w-28 rounded-[4px]" />
            <Skeleton className="h-5 w-20 rounded-[6px]" />
          </div>
          <Skeleton className="mt-3.5 h-5 w-3/4 rounded-[6px]" />
          <Skeleton className="mt-2.5 h-4 w-full rounded-[6px]" />
          <Skeleton className="mt-2 h-4 w-11/12 rounded-[6px]" />
          <Skeleton className="mt-2 h-4 w-2/3 rounded-[6px]" />
        </div>
      ))}
    </div>
  );
}

export function JournalPage({
  displayName,
  initialComposerOpen = false,
}: {
  displayName: string;
  initialComposerOpen?: boolean;
}) {
  const mounted = useMounted();
  const [initialNow] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMood, setSelectedMood] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [moodOpen, setMoodOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const { data: entries, error, isLoading, mutate } = useSWR(
    "entries",
    getEntries,
    { revalidateOnFocus: false },
  );

  const now = mounted ? initialNow : null;

  const handleRefresh = useCallback(() => {
    void mutate();
  }, [mutate]);

  const handleNewEntry = () => {
    window.dispatchEvent(new CustomEvent("journal:new-entry"));
  };

  const availableTags = useMemo(
    () =>
      [...new Set((entries ?? []).flatMap((entry) => entry.tags ?? []))].sort(
        (a, b) => a.localeCompare(b, "uk-UA"),
      ),
    [entries],
  );

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("uk-UA");

    return (entries ?? []).filter((entry) => {
      const matchesQuery =
        !query ||
        `${entry.title ?? ""}\n${entry.content}\n${(entry.tags ?? []).join(" ")}`
          .toLocaleLowerCase("uk-UA")
          .includes(query);
      const matchesMood =
        selectedMood === "all" || entry.mood === selectedMood;
      const matchesTag =
        selectedTag === "all" || (entry.tags ?? []).includes(selectedTag);
      const entryDate = new Date(entry.created_at);
      const rangeStart = dateRange?.from
        ? new Date(
            dateRange.from.getFullYear(),
            dateRange.from.getMonth(),
            dateRange.from.getDate(),
          )
        : null;
      const lastSelectedDate = dateRange?.to ?? dateRange?.from;
      const rangeEnd = lastSelectedDate
        ? new Date(
            lastSelectedDate.getFullYear(),
            lastSelectedDate.getMonth(),
            lastSelectedDate.getDate() + 1,
          )
        : null;
      const matchesDate =
        (!rangeStart || entryDate >= rangeStart) &&
        (!rangeEnd || entryDate < rangeEnd);

      return matchesQuery && matchesMood && matchesTag && matchesDate;
    });
  }, [entries, searchQuery, selectedMood, selectedTag, dateRange]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedMood !== "all" ||
    selectedTag !== "all" ||
    Boolean(dateRange?.from);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedMood("all");
    setSelectedTag("all");
    setDateRange(undefined);
  };

  const formatFileDate = (date: Date) =>
    [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

  const handleMarkdownExport = () => {
    if (filteredEntries.length === 0) return;

    setExportError(null);
    const content = createJournalMarkdown(filteredEntries);
    const file = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    const exportRange = dateRange?.from
      ? `${formatFileDate(dateRange.from)}${dateRange.to ? `_${formatFileDate(dateRange.to)}` : ""}`
      : formatFileDate(new Date());
    link.download = `personal-journal-${exportRange}.md`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePdfExport = () => {
    if (filteredEntries.length === 0) return;

    setExportError(null);
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setExportError(
        "Браузер заблокував вікно друку. Дозвольте спливаючі вікна для цього сайту й спробуйте ще раз.",
      );
      return;
    }

    printWindow.opener = null;
    printWindow.document.open();
    printWindow.document.write(createJournalPrintHtml(filteredEntries));
    printWindow.document.close();
    printWindow.focus();
    const imagesReady = Promise.all(
      Array.from(printWindow.document.images).map(
        (image) =>
          new Promise<void>((resolve) => {
            if (image.complete) {
              resolve();
              return;
            }
            image.onload = () => resolve();
            image.onerror = () => resolve();
          }),
      ),
    );
    const imageTimeout = new Promise<void>((resolve) => {
      printWindow.setTimeout(resolve, 5000);
    });
    void Promise.race([imagesReady, imageTimeout]).then(() => {
      if (!printWindow.closed) printWindow.print();
    });
  };

  const showControls = !isLoading && !error && Boolean(entries?.length);
  const activeMood = selectedMood === "all" ? null : getMood(selectedMood);

  const activeFilterChips: { key: string; label: string; onRemove: () => void }[] =
    [];
  if (searchQuery.trim()) {
    activeFilterChips.push({
      key: "search",
      label: `Пошук: «${searchQuery.trim()}»`,
      onRemove: () => setSearchQuery(""),
    });
  }
  if (activeMood) {
    activeFilterChips.push({
      key: "mood",
      label: `Настрій: ${activeMood.emoji} ${activeMood.label}`,
      onRemove: () => setSelectedMood("all"),
    });
  }
  if (selectedTag !== "all") {
    activeFilterChips.push({
      key: "tag",
      label: `Тег: #${selectedTag}`,
      onRemove: () => setSelectedTag("all"),
    });
  }
  if (dateRange?.from) {
    activeFilterChips.push({
      key: "date",
      label: `Дата: ${formatDateRangeLabel(dateRange)}`,
      onRemove: () => setDateRange(undefined),
    });
  }

  const heading = now
    ? `${getGreeting(now.getHours())}${displayName ? `, ${displayName}` : ""}`
    : displayName
      ? `Вітаємо, ${displayName}`
      : "Ваш журнал";

  return (
    <AppShell displayName={displayName} entryCount={entries?.length}>
      <header className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0">
          <p className="mono-kicker text-muted-foreground">
            {now ? formatDateKicker(now) : "Щоденник"}
          </p>
          <h1 className="mt-2.5 text-[30px] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-[37px]">
            {heading}
          </h1>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center xl:w-auto xl:shrink-0">
          {showControls && (
            <div className="relative w-full sm:flex-1 xl:w-[230px] xl:flex-none">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Пошук у записах"
                placeholder="Пошук у записах…"
                className="bg-card pl-10 pr-11 shadow-paper"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Очистити пошук"
                  className="absolute right-0 top-0 inline-flex size-11 items-center justify-center rounded-r-[10px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              )}
            </div>
          )}
          <Button
            type="button"
            onClick={handleNewEntry}
            className="shrink-0 shadow-paper"
          >
            <Plus aria-hidden="true" className="size-4" />
            Новий запис
          </Button>
        </div>
      </header>

      {showControls && now ? (
        <WeekStrip now={now} entries={entries ?? []} />
      ) : isLoading || !now ? (
        <WeekStripSkeleton />
      ) : null}

      <div className="mt-5">
        <EntryEditor
          onSuccess={handleRefresh}
          initialExpanded={initialComposerOpen}
        />
      </div>

      <section className="mt-8" aria-labelledby="recent-entries-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mono-kicker text-muted-foreground">Архів</p>
            <h2
              id="recent-entries-heading"
              className="mt-1 text-[20px] font-semibold tracking-[-0.015em] text-foreground"
            >
              Останні записи
            </h2>
          </div>

          {showControls && (
            <div className="flex items-center gap-2">
              <p
                role="status"
                aria-live="polite"
                className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground"
              >
                {hasActiveFilters
                  ? `Знайдено: ${formatEntryCount(filteredEntries.length)}`
                  : formatEntryCount(entries?.length ?? 0)}
              </p>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filteredEntries.length === 0}
                    aria-label="Експортувати записи"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    Експорт
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 opacity-70"
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuLabel className="px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Формат експорту
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={handleMarkdownExport}
                    className="items-start py-2.5"
                  >
                    <FileText aria-hidden="true" className="mt-0.5" />
                    <span>
                      <span className="block font-medium">
                        Markdown (.md)
                      </span>
                      <span className="block whitespace-normal text-xs leading-relaxed text-muted-foreground">
                        Текстовий формат для зберігання й перенесення
                      </span>
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={handlePdfExport}
                    className="items-start py-2.5"
                  >
                    <Printer aria-hidden="true" className="mt-0.5" />
                    <span>
                      <span className="block font-medium">
                        Друк або PDF
                      </span>
                      <span className="block whitespace-normal text-xs leading-relaxed text-muted-foreground">
                        У вікні друку виберіть «Зберегти як PDF»
                      </span>
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        {showControls && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Popover open={moodOpen} onOpenChange={setMoodOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      "gap-2",
                      selectedMood !== "all" && "border-primary/50 bg-card",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mood-dot size-2.5 rounded-full",
                        getMoodClass(selectedMood === "all" ? null : selectedMood),
                      )}
                    />
                    <span>
                      {activeMood
                        ? `${activeMood.emoji} ${activeMood.label}`
                        : "Настрій"}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 opacity-70"
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-56 p-1.5">
                  <div className="space-y-0.5" role="listbox" aria-label="Фільтр за настроєм">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selectedMood === "all"}
                      onClick={() => {
                        setSelectedMood("all");
                        setMoodOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[8px] px-2.5 text-left text-[13.5px] text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Усі настрої
                      {selectedMood === "all" && (
                        <Check aria-hidden="true" className="size-4 text-primary" />
                      )}
                    </button>
                    {moods.map((mood) => (
                      <button
                        key={mood.value}
                        type="button"
                        role="option"
                        aria-selected={selectedMood === mood.value}
                        onClick={() => {
                          setSelectedMood(mood.value);
                          setMoodOpen(false);
                        }}
                        className={cn(
                          "flex min-h-11 w-full items-center gap-2 rounded-[8px] px-2.5 text-left text-[13.5px] text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selectedMood === mood.value && "bg-accent",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mood-dot size-2.5 shrink-0 rounded-full",
                            getMoodClass(mood.value),
                          )}
                        />
                        <span aria-hidden="true">{mood.emoji}</span>
                        <span className="flex-1">{mood.label}</span>
                        {selectedMood === mood.value && (
                          <Check
                            aria-hidden="true"
                            className="size-4 text-primary"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <Popover open={tagOpen} onOpenChange={setTagOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={availableTags.length === 0}
                    className={cn(
                      "gap-2",
                      selectedTag !== "all" && "border-primary/50 bg-card",
                    )}
                  >
                    <span className="max-w-[140px] truncate">
                      {selectedTag === "all" ? "Теги" : `#${selectedTag}`}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 opacity-70"
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="max-h-72 w-56 overflow-y-auto p-1.5">
                  <div className="space-y-0.5" role="listbox" aria-label="Фільтр за тегом">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selectedTag === "all"}
                      onClick={() => {
                        setSelectedTag("all");
                        setTagOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[8px] px-2.5 text-left text-[13.5px] text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Усі теги
                      {selectedTag === "all" && (
                        <Check aria-hidden="true" className="size-4 text-primary" />
                      )}
                    </button>
                    {availableTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        role="option"
                        aria-selected={selectedTag === tag}
                        onClick={() => {
                          setSelectedTag(tag);
                          setTagOpen(false);
                        }}
                        className={cn(
                          "flex min-h-11 w-full items-center justify-between gap-2 rounded-[8px] px-2.5 text-left text-[13.5px] text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selectedTag === tag && "bg-accent",
                        )}
                      >
                        <span className="truncate">#{tag}</span>
                        {selectedTag === tag && (
                          <Check
                            aria-hidden="true"
                            className="size-4 shrink-0 text-primary"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      "gap-2",
                      dateRange?.from && "border-primary/50 bg-card",
                    )}
                  >
                    <CalendarDays aria-hidden="true" className="size-4" />
                    <span className="max-w-[140px] truncate sm:max-w-none">
                      {dateRange?.from
                        ? formatDateRangeLabel(dateRange)
                        : "Дата"}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 opacity-70"
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="range"
                    selected={dateRange}
                    onSelect={(range) => {
                      setDateRange(range);
                      if (range?.from && range?.to) setDateOpen(false);
                    }}
                    numberOfMonths={1}
                    locale={uk}
                    showOutsideDays={false}
                    initialFocus
                    className="p-3"
                  />
                  <div className="border-t border-border p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      disabled={!dateRange?.from}
                      onClick={() => {
                        setDateRange(undefined);
                        setDateOpen(false);
                      }}
                    >
                      Прибрати дату
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground"
                >
                  Скинути все
                </Button>
              )}
            </div>

            {activeFilterChips.length > 0 && (
              <div
                aria-label="Активні фільтри"
                className="flex flex-wrap gap-2"
              >
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Прибрати фільтр: ${chip.label}`}
                    className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card pl-3.5 pr-2 text-[12.5px] font-medium text-foreground transition-colors hover:border-destructive/40 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="max-w-[200px] truncate">
                      {chip.label}
                    </span>
                    <X aria-hidden="true" className="size-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {exportError && <FormMessage>{exportError}</FormMessage>}
          </div>
        )}

        <div className="mt-5">
          {isLoading ? (
            <EntryListSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="paper-panel flex flex-col items-center px-6 py-10 text-center"
            >
              <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-destructive/10 text-destructive">
                <AlertCircle aria-hidden="true" className="size-5" />
              </div>
              <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">
                Не вдалося завантажити записи
              </h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                {error.message}
              </p>
              <Button
                variant="outline"
                onClick={() => void mutate()}
                className="mt-5"
              >
                Спробувати ще раз
              </Button>
            </div>
          ) : (
            <EntryList
              entries={filteredEntries}
              onUpdate={handleRefresh}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
              onStartWriting={handleNewEntry}
            />
          )}
        </div>
      </section>
    </AppShell>
  );
}
