"use client";

import useSWR from "swr";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Lock,
  Plus,
  Smile,
} from "lucide-react";
import { getEntries } from "@/lib/actions";
import type { JournalEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "./app-shell";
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

function getActivityDays(entries: JournalEntry[]) {
  const today = new Date();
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

function getMonthlyEntryCount(entries: JournalEntry[]) {
  const now = new Date();

  return entries.filter((entry) => {
    const date = new Date(entry.created_at);
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  }).length;
}

function InsightsSkeleton() {
  return (
    <div role="status" aria-label="Завантаження огляду">
      <span className="sr-only">Завантаження огляду…</span>
      <div aria-hidden="true">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-border bg-border xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="bg-card px-4 py-4 sm:px-5 sm:py-5">
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-2.5 w-24 rounded-[4px]" />
                <Skeleton className="size-4 rounded-[4px]" />
              </div>
              <Skeleton className="mt-3 h-7 w-14 rounded-[6px]" />
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {[0, 1].map((panel) => (
            <div key={panel} className="paper-panel p-5 sm:p-6">
              <Skeleton className="h-2.5 w-20 rounded-[4px]" />
              <Skeleton className="mt-2.5 h-6 w-44 rounded-[6px]" />
              <Skeleton className="mt-2 h-3.5 w-56 max-w-full rounded-[4px]" />
              <div className="mt-6 space-y-4">
                {[0, 1, 2, 3].map((row) => (
                  <div key={row}>
                    <div className="flex items-center justify-between gap-3">
                      <Skeleton className="h-4 w-28 rounded-[4px]" />
                      <Skeleton className="h-4 w-16 rounded-[4px]" />
                    </div>
                    <Skeleton className="mt-2.5 h-2.5 w-full rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MoodDistribution({ entries }: { entries: JournalEntry[] }) {
  const counts = moods
    .map((mood) => ({
      ...mood,
      count: entries.filter((entry) => entry.mood === mood.value).length,
    }))
    .filter((mood) => mood.count > 0);
  const total = counts.reduce((sum, mood) => sum + mood.count, 0);
  const withoutMood = entries.length - total;

  return (
    <section
      aria-labelledby="mood-distribution-heading"
      className="paper-panel min-w-0 p-5 sm:p-6"
    >
      <p className="mono-kicker text-muted-foreground">Настрої</p>
      <div className="mt-1.5 flex flex-wrap items-end justify-between gap-2">
        <h2
          id="mood-distribution-heading"
          className="text-[19px] font-semibold tracking-[-0.018em] text-foreground"
        >
          Розподіл настроїв
        </h2>
        {total > 0 && (
          <span className="rounded-[7px] bg-secondary px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-secondary-foreground">
            {formatEntryCount(total)}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
        Як часто ви обирали кожен настрій у своїх записах.
      </p>

      {total === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-[12px] border border-dashed border-border bg-background/40 px-5 py-8 text-center">
          <span className="flex size-10 items-center justify-center rounded-[11px] bg-secondary text-muted-foreground">
            <Smile aria-hidden="true" className="size-[18px]" />
          </span>
          <p className="mt-3 text-sm font-medium text-foreground">
            Настроїв поки не вказано
          </p>
          <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
            Додайте настрій до запису, щоб побачити розподіл.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-5 space-y-4">
            {counts.map((mood) => {
              const percentage = Math.round((mood.count / total) * 100);
              const exactPercentage = (mood.count / total) * 100;

              return (
                <li key={mood.value}>
                  <div className="flex items-center justify-between gap-3 text-[13.5px]">
                    <span
                      className={cn(
                        "flex min-w-0 items-center gap-2 font-medium text-[color:var(--mood-label)]",
                        getMoodClass(mood.value),
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="mood-dot size-2.5 shrink-0 rounded-full"
                      />
                      <span aria-hidden="true">{mood.emoji}</span>
                      <span className="truncate">{mood.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                      {mood.count} · {percentage}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Частка настрою: ${mood.label}`}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={mood.count}
                    aria-valuetext={`${mood.count} з ${total} (${percentage}%)`}
                    className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary"
                  >
                    <div
                      className={cn(
                        "mood-dot h-full rounded-full",
                        getMoodClass(mood.value),
                      )}
                      style={{ width: `${exactPercentage}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 border-t border-border pt-3.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
            Із настроєм: {formatEntryCount(total)}
            {withoutMood > 0 && (
              <> · Без настрою: {formatEntryCount(withoutMood)}</>
            )}
          </p>
        </>
      )}
    </section>
  );
}

function ActivityChart({ entries }: { entries: JournalEntry[] }) {
  const days = getActivityDays(entries);
  const maxCount = Math.max(...days.map((day) => day.count), 1);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const chartLabel = `Кількість записів за останні 7 днів: ${days
    .map(
      (day) =>
        `${day.label}, ${day.date.getDate()} — ${formatEntryCount(day.count)}`,
    )
    .join("; ")}.`;

  return (
    <section
      aria-labelledby="activity-chart-heading"
      className="paper-panel min-w-0 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="mono-kicker text-muted-foreground">Останні 7 днів</p>
          <h2
            id="activity-chart-heading"
            className="mt-1.5 text-[19px] font-semibold tracking-[-0.018em] text-foreground"
          >
            Активність
          </h2>
        </div>
        <span className="rounded-[7px] bg-secondary px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-secondary-foreground">
          Разом: {formatEntryCount(total)}
        </span>
      </div>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
        Кількість створених записів щодня.
      </p>

      {total === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-[12px] border border-dashed border-border bg-background/40 px-5 py-8 text-center">
          <span className="flex size-10 items-center justify-center rounded-[11px] bg-secondary text-muted-foreground">
            <ChartNoAxesCombined aria-hidden="true" className="size-[18px]" />
          </span>
          <p className="mt-3 text-sm font-medium text-foreground">
            За останні 7 днів записів немає
          </p>
          <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
            Нові записи з’являться на цьому графіку.
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div
            role="img"
            aria-label={chartLabel}
            className="grid grid-cols-7 gap-1.5 sm:gap-2.5"
          >
            {days.map((day) => {
              const height =
                day.count > 0
                  ? `${Math.max((day.count / maxCount) * 100, 8)}%`
                  : "0%";

              return (
                <div
                  key={day.key}
                  className="flex min-w-0 flex-col items-center"
                  title={`${day.label}, ${day.date.getDate()} — ${formatEntryCount(day.count)}`}
                >
                  <span
                    className={cn(
                      "mb-1.5 font-mono text-[11px] leading-none tabular-nums",
                      day.count > 0
                        ? "font-medium text-foreground"
                        : "text-muted-foreground/70",
                    )}
                  >
                    {day.count}
                  </span>
                  <div className="flex h-28 w-full items-end justify-center rounded-[10px] bg-secondary/60 px-1 pb-1 pt-1 sm:h-32">
                    {day.count > 0 ? (
                      <div
                        className="w-full max-w-7 rounded-[6px] bg-primary"
                        style={{ height }}
                      />
                    ) : (
                      <span className="h-1 w-full max-w-7 rounded-full bg-border" />
                    )}
                  </div>
                  <span
                    className={cn(
                      "mt-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.08em]",
                      day.isToday ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {day.label}
                  </span>
                  <span className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                    {day.date.getDate()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export function InsightsDashboard({
  displayName,
}: {
  displayName: string;
}) {
  const { data: entries, error, isLoading, mutate } = useSWR(
    "entries-insights",
    () => getEntries({ includeImages: false }),
    { revalidateOnFocus: false },
  );
  const journalEntries = entries ?? [];
  const entriesWithMood = journalEntries.filter(
    (entry) => entry.mood !== null,
  );
  const topMood = moods
    .map((mood) => ({
      ...mood,
      count: entriesWithMood.filter((entry) => entry.mood === mood.value)
        .length,
    }))
    .sort((a, b) => b.count - a.count)[0];
  const hasTopMood = Boolean(topMood && topMood.count > 0);

  return (
    <AppShell displayName={displayName} entryCount={entries?.length}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mono-kicker text-muted-foreground">Ваш журнал</p>
          <h1 className="mt-2.5 text-[30px] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-[37px]">
            Огляд
          </h1>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            Спокійна статистика ваших записів і настроїв — без оцінок і
            змагань.
          </p>
        </div>
        <p className="hidden shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-3.5 py-2.5 text-[12.5px] font-medium text-muted-foreground sm:flex">
          <Lock aria-hidden="true" className="size-3.5" />
          Лише ваші дані
        </p>
      </header>

      <div className="mt-6">
        {isLoading ? (
          <InsightsSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="paper-panel flex flex-col items-center px-6 py-10 text-center"
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-destructive/10 text-destructive">
              <AlertCircle aria-hidden="true" className="size-5" />
            </div>
            <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">
              Не вдалося завантажити огляд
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
        ) : journalEntries.length === 0 ? (
          <div className="paper-panel flex flex-col items-center px-6 py-12 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-secondary text-primary">
              <BookOpen aria-hidden="true" className="size-5" />
            </div>
            <p className="mono-kicker text-muted-foreground">Порожній журнал</p>
            <h2 className="mt-2 text-[21px] font-semibold tracking-[-0.018em] text-foreground">
              Огляд з’явиться з вашими записами
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Створіть перший запис, щоб побачити розподіл настроїв і
              активність за останні 7 днів.
            </p>
            <Button asChild className="mt-5">
              <Link href="/?new=1">
                <Plus aria-hidden="true" className="size-4" />
                Створити перший запис
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <section
              aria-label="Коротко про журнал"
              className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-border bg-border xl:grid-cols-4"
            >
              <div className="min-w-0 bg-card px-4 py-4 sm:px-5 sm:py-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="mono-kicker text-muted-foreground">
                    Усього записів
                  </p>
                  <BookOpen
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground/70"
                  />
                </div>
                <p className="mt-2.5 text-[26px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-foreground sm:text-[30px]">
                  {journalEntries.length}
                </p>
              </div>

              <div className="min-w-0 bg-card px-4 py-4 sm:px-5 sm:py-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="mono-kicker text-muted-foreground">
                    Цього місяця
                  </p>
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground/70"
                  />
                </div>
                <p className="mt-2.5 text-[26px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-foreground sm:text-[30px]">
                  {getMonthlyEntryCount(journalEntries)}
                </p>
              </div>

              <div className="min-w-0 bg-card px-4 py-4 sm:px-5 sm:py-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="mono-kicker text-muted-foreground">
                    Із настроєм
                  </p>
                  <Smile
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground/70"
                  />
                </div>
                <p className="mt-2.5 text-[26px] font-semibold leading-none tracking-[-0.025em] tabular-nums text-foreground sm:text-[30px]">
                  {entriesWithMood.length}
                </p>
              </div>

              <div className="min-w-0 bg-card px-4 py-4 sm:px-5 sm:py-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="mono-kicker text-muted-foreground">
                    Частий настрій
                  </p>
                  <ChartNoAxesCombined
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground/70"
                  />
                </div>
                <p
                  className={cn(
                    "mt-3 break-words text-[16px] font-semibold leading-[1.25] tracking-[-0.012em] sm:text-[20px]",
                    hasTopMood && topMood
                      ? cn(
                          "text-[color:var(--mood-label)]",
                          getMoodClass(topMood.value),
                        )
                      : "text-muted-foreground",
                  )}
                >
                  {hasTopMood && topMood
                    ? `${topMood.emoji} ${topMood.label}`
                    : "Ще не вказано"}
                </p>
              </div>
            </section>

            <section
              aria-label="Статистика журналу"
              className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]"
            >
              <MoodDistribution entries={journalEntries} />
              <ActivityChart entries={journalEntries} />
            </section>
          </>
        )}
      </div>

      <p className="mt-6 flex items-start gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
        <Activity aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        Статистика рахується лише за вашими записами й оновлюється після змін у
        журналі.
      </p>
    </AppShell>
  );
}
