"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { uk } from "date-fns/locale";
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Plus,
} from "lucide-react";
import { getEntries } from "@/lib/actions";
import type { JournalEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "./app-shell";
import { EntryCard } from "./entry-card";
import {
  formatEntryCount,
  getLocalDateKey,
  getMoodClass,
  moods,
} from "./moods";
import { cn } from "@/lib/utils";

function capitalize(value: string) {
  return value.charAt(0).toLocaleUpperCase("uk-UA") + value.slice(1);
}

function formatSelectedDate(date: Date) {
  return capitalize(
    date
      .toLocaleDateString("uk-UA", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
      .replace(/\s*р\.$/, ""),
  );
}

function formatMonthLabel(date: Date) {
  return capitalize(
    date
      .toLocaleDateString("uk-UA", {
        month: "long",
        year: "numeric",
      })
      .replace(/\s*р\.$/, ""),
  );
}

function CalendarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="paper-panel p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <Skeleton className="h-2.5 w-16 rounded-[4px]" />
          <Skeleton className="mt-2 h-5 w-36 rounded-[6px]" />
        </div>
        <Skeleton className="h-11 w-24 rounded-[10px]" />
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={`weekday-${index}`} className="h-3 rounded-[4px]" />
        ))}
        {Array.from({ length: 35 }, (_, index) => (
          <Skeleton key={`day-${index}`} className="aspect-square rounded-[10px]" />
        ))}
      </div>
      <div className="mt-4 border-t border-border pt-3.5">
        <Skeleton className="h-3 w-56 rounded-[4px]" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={`legend-${index}`} className="h-3.5 rounded-[4px]" />
          ))}
        </div>
      </div>
    </div>
  );
}

function SelectedDaySkeleton() {
  return (
    <div role="status" aria-label="Завантаження записів дня">
      <span className="sr-only">Завантаження записів дня…</span>
      <div aria-hidden="true">
        <Skeleton className="h-2.5 w-24 rounded-[4px]" />
        <Skeleton className="mt-2 h-6 w-64 max-w-full rounded-[6px]" />
        <div className="mt-4 space-y-3">
          {[0, 1].map((index) => (
            <div key={index} className="paper-panel px-5 py-5">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-3 w-28 rounded-[4px]" />
                <Skeleton className="h-5 w-20 rounded-[6px]" />
              </div>
              <Skeleton className="mt-3.5 h-5 w-2/3 rounded-[6px]" />
              <Skeleton className="mt-2.5 h-4 w-full rounded-[6px]" />
              <Skeleton className="mt-2 h-4 w-4/5 rounded-[6px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="paper-panel mt-6 grid grid-cols-2 overflow-hidden"
    >
      {[0, 1].map((index) => (
        <div
          key={index}
          className={cn(
            "px-4 py-4 sm:px-6 sm:py-5",
            index === 0 && "border-r border-border",
          )}
        >
          <Skeleton className="h-2.5 w-24 rounded-[4px]" />
          <Skeleton className="mt-2.5 h-7 w-12 rounded-[6px]" />
        </div>
      ))}
    </section>
  );
}

export function CalendarView({ displayName }: { displayName: string }) {
  const [month, setMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    () => new Date(),
  );
  const { data: entries, error, isLoading, mutate } = useSWR(
    "entries",
    getEntries,
    { revalidateOnFocus: false },
  );
  const journalEntries = useMemo(() => entries ?? [], [entries]);

  const entriesByDate = useMemo(() => {
    const groups = new Map<string, JournalEntry[]>();

    journalEntries.forEach((entry) => {
      const key = getLocalDateKey(new Date(entry.created_at));
      const dayEntries = groups.get(key) ?? [];
      dayEntries.push(entry);
      groups.set(key, dayEntries);
    });

    return groups;
  }, [journalEntries]);

  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-`;
  const monthlyEntries = journalEntries.filter((entry) =>
    getLocalDateKey(new Date(entry.created_at)).startsWith(monthPrefix),
  );
  const activeDays = Array.from(entriesByDate.keys()).filter((key) =>
    key.startsWith(monthPrefix),
  ).length;
  const selectedEntries = selectedDate
    ? [...(entriesByDate.get(getLocalDateKey(selectedDate)) ?? [])].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
    : [];
  const monthLabel = formatMonthLabel(month);

  const goToToday = () => {
    const today = new Date();
    setMonth(today);
    setSelectedDate(today);
  };

  const renderDayMarker = (date: Date) => {
    const dayEntries = entriesByDate.get(getLocalDateKey(date));
    if (!dayEntries || dayEntries.length === 0) return null;

    return dayEntries.slice(0, 3).map((entry) => (
      <span
        key={entry.id}
        className={cn(
          "mood-dot size-1 shrink-0 rounded-full",
          getMoodClass(entry.mood),
        )}
      />
    ));
  };

  return (
    <AppShell displayName={displayName} entryCount={entries?.length}>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mono-kicker text-muted-foreground">Ваш журнал</p>
          <h1 className="mt-2.5 text-[30px] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-[37px]">
            Календар
          </h1>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            Переглядайте записи за днями та помічайте, як змінюється ваш
            настрій.
          </p>
        </div>

        <Button asChild className="shrink-0 shadow-paper">
          <Link href="/?new=1">
            <Plus aria-hidden="true" className="size-4" />
            Новий запис
          </Link>
        </Button>
      </header>

      {isLoading ? (
        <>
          <StatsSkeleton />
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <CalendarSkeleton />
            <SelectedDaySkeleton />
          </div>
        </>
      ) : error ? (
        <div
          role="alert"
          className="paper-panel mt-6 flex flex-col items-center px-6 py-10 text-center"
        >
          <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-destructive/10 text-destructive">
            <AlertCircle aria-hidden="true" className="size-5" />
          </div>
          <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">
            Не вдалося завантажити календар
          </h2>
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
        <>
          <section
            aria-label="Активність за місяць"
            className="paper-panel mt-6 grid grid-cols-2 overflow-hidden"
          >
            <div className="flex min-w-0 items-center gap-3 border-r border-border px-4 py-4 sm:gap-3.5 sm:px-6 sm:py-5">
              <span className="hidden size-10 shrink-0 items-center justify-center rounded-[11px] bg-secondary text-primary sm:flex">
                <BookOpen aria-hidden="true" className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="mono-kicker text-muted-foreground">
                  Записів за місяць
                </p>
                <p className="mt-1.5 text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-foreground">
                  {monthlyEntries.length}
                </p>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-3 px-4 py-4 sm:gap-3.5 sm:px-6 sm:py-5">
              <span className="hidden size-10 shrink-0 items-center justify-center rounded-[11px] bg-secondary text-primary sm:flex">
                <CalendarDays aria-hidden="true" className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="mono-kicker text-muted-foreground">
                  Днів із записами
                </p>
                <p className="mt-1.5 text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-foreground">
                  {activeDays}
                </p>
              </div>
            </div>
          </section>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <section
              aria-labelledby="calendar-month-heading"
              className="paper-panel min-w-0 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="mono-kicker text-muted-foreground">Місяць</p>
                  <h2
                    id="calendar-month-heading"
                    className="mt-0.5 truncate text-[18px] font-semibold tracking-[-0.015em] text-foreground"
                  >
                    {monthLabel}
                  </h2>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={goToToday}
                  className="shrink-0"
                >
                  <CalendarDays aria-hidden="true" className="size-4" />
                  Сьогодні
                </Button>
              </div>

              <Calendar
                mode="single"
                locale={uk}
                month={month}
                onMonthChange={(nextMonth) => {
                  setMonth(nextMonth);
                  setSelectedDate(undefined);
                }}
                selected={selectedDate}
                onSelect={setSelectedDate}
                showOutsideDays={false}
                dayMarker={renderDayMarker}
                labels={{
                  labelDayButton: (date, modifiers) => {
                    const dayEntries =
                      entriesByDate.get(getLocalDateKey(date)) ?? [];
                    const dateLabel = date
                      .toLocaleDateString("uk-UA", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                      .replace(/\s*р\.$/, "");

                    return `${dateLabel}${modifiers.today ? ", сьогодні" : ""}${
                      modifiers.selected ? ", вибрано" : ""
                    }, ${
                      dayEntries.length > 0
                        ? formatEntryCount(dayEntries.length)
                        : "записів немає"
                    }`;
                  },
                }}
                className="mx-auto mt-2 w-full [--cell-size:44px] sm:[--cell-size:46px]"
              />

              <div className="mt-4 border-t border-border pt-3.5">
                <p className="text-[12px] leading-relaxed text-muted-foreground">
                  Крапки під датою — настрої записів цього дня. Натисніть на
                  день, щоб переглянути його записи.
                </p>
                <ul
                  aria-label="Позначки настроїв"
                  className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-2"
                >
                  {moods.map((mood) => (
                    <li
                      key={mood.value}
                      className={cn(
                        "flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground",
                        getMoodClass(mood.value),
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="mood-dot size-2 shrink-0 rounded-full"
                      />
                      <span aria-hidden="true" className="text-[12.5px]">
                        {mood.emoji}
                      </span>
                      <span className="truncate">{mood.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section
              aria-labelledby="selected-day-heading"
              className="min-w-0"
            >
              <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="mono-kicker text-muted-foreground">
                    Обраний день
                  </p>
                  <h2
                    id="selected-day-heading"
                    className="mt-1.5 text-[20px] font-semibold leading-[1.22] tracking-[-0.02em] text-foreground sm:text-[22px]"
                  >
                    {selectedDate
                      ? formatSelectedDate(selectedDate)
                      : "Записи дня"}
                  </h2>
                </div>
                {selectedDate && (
                  <p className="shrink-0 rounded-[7px] bg-secondary px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-secondary-foreground">
                    {formatEntryCount(selectedEntries.length)}
                  </p>
                )}
              </div>

              <div className="mt-4">
                {journalEntries.length === 0 ? (
                  <div className="paper-panel flex flex-col items-center px-6 py-10 text-center">
                    <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-secondary text-primary">
                      <BookOpen aria-hidden="true" className="size-5" />
                    </div>
                    <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-foreground">
                      Календар чекає на перший запис
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                      Створіть перший запис — і дні з активністю з’являться на
                      календарі.
                    </p>
                    <Button asChild className="mt-5">
                      <Link href="/?new=1">
                        <Plus aria-hidden="true" className="size-4" />
                        Створити перший запис
                      </Link>
                    </Button>
                  </div>
                ) : selectedEntries.length > 0 ? (
                  <div className="space-y-3">
                    {selectedEntries.map((entry) => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        onUpdate={() => void mutate()}
                      />
                    ))}
                  </div>
                ) : selectedDate ? (
                  <div className="paper-panel flex flex-col items-center px-6 py-9 text-center">
                    <div className="mb-3.5 flex size-11 items-center justify-center rounded-[13px] bg-secondary text-muted-foreground">
                      <CalendarDays aria-hidden="true" className="size-[18px]" />
                    </div>
                    <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
                      За цей день записів немає
                    </h3>
                    <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                      Оберіть інший день у календарі або додайте новий запис.
                    </p>
                    <Button asChild variant="outline" className="mt-4">
                      <Link href="/?new=1">
                        <Plus aria-hidden="true" className="size-4" />
                        Новий запис
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="paper-panel flex flex-col items-center px-6 py-9 text-center">
                    <div className="mb-3.5 flex size-11 items-center justify-center rounded-[13px] bg-secondary text-muted-foreground">
                      <CalendarDays aria-hidden="true" className="size-[18px]" />
                    </div>
                    <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">
                      Оберіть день у календарі
                    </h3>
                    <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                      Натисніть на дату, щоб побачити записи цього дня.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={goToToday}
                      className="mt-4"
                    >
                      Обрати сьогодні
                    </Button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </AppShell>
  );
}
