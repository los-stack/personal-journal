"use client";

import type { JournalEntry } from "@/lib/types";
import { EntryCard } from "./entry-card";
import { BookOpen, PenLine, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EntryListProps {
  entries: JournalEntry[];
  onUpdate?: () => void;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  onStartWriting?: () => void;
}

function startNewEntry() {
  window.dispatchEvent(new CustomEvent("journal:new-entry"));
}

export function EntryList({
  entries,
  onUpdate,
  hasActiveFilters = false,
  onClearFilters,
  onStartWriting = startNewEntry,
}: EntryListProps) {
  if (entries.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="paper-panel flex flex-col items-center px-6 py-12 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-secondary text-muted-foreground">
            <SearchX aria-hidden="true" className="size-5" />
          </div>
          <p className="mono-kicker text-muted-foreground">Пошук</p>
          <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.015em] text-foreground">
            Нічого не знайдено
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Спробуйте змінити пошуковий запит, настрій, тег або період.
          </p>
          <Button variant="outline" onClick={onClearFilters} className="mt-5">
            Очистити фільтри
          </Button>
        </div>
      );
    }

    return (
      <div className="ink-sheet mood-calm flex flex-col items-center px-6 py-12 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-[14px] bg-secondary text-primary">
          <BookOpen aria-hidden="true" className="size-5" />
        </div>
        <p className="mono-kicker text-muted-foreground">Порожній журнал</p>
        <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.015em] text-foreground">
          Ваш журнал порожній
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Почніть із першого запису — кілька думок, настрій або фото. Ваші
          записи бачите лише ви.
        </p>
        <Button onClick={onStartWriting} className="mt-5">
          <PenLine aria-hidden="true" className="size-4" />
          Створити перший запис
        </Button>
      </div>
    );
  }

  const pinnedEntries = entries.filter((entry) => entry.is_pinned);
  const groupedEntries = entries
    .filter((entry) => !entry.is_pinned)
    .reduce<Record<string, JournalEntry[]>>((groups, entry) => {
      const date = new Date(entry.created_at)
        .toLocaleDateString("uk-UA", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
        .replace(/\s*р\.$/, "");
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(entry);
      return groups;
    }, {});

  return (
    <div className="space-y-7">
      {pinnedEntries.length > 0 && (
        <section aria-label="Закріплені записи">
          <div className="mb-3 flex items-center gap-3">
            <h2 className="font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
              Закріплені
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </div>
          <div className="space-y-3">
            {pinnedEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} onUpdate={onUpdate} />
            ))}
          </div>
        </section>
      )}

      {Object.entries(groupedEntries).map(([date, dateEntries]) => (
        <section key={date} aria-label={`Записи за ${date}`}>
          <div className="mb-3 flex items-center gap-3">
            <h2 className="font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
              {date}
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </div>
          <div className="space-y-3">
            {dateEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} onUpdate={onUpdate} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
