"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { Loader2, PenLine, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormMessage } from "@/components/ui/form-message";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { createEntry } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { getMoodClass, moods } from "./moods";
import { TagInput } from "./tag-input";

interface EntryEditorProps {
  onSuccess?: () => void;
  initialExpanded?: boolean;
}

const maxTitleLength = 120;
const maxContentLength = 10000;

export function EntryEditor({
  onSuccess,
  initialExpanded = false,
}: EntryEditorProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const contentId = useId();
  const moodLabelId = useId();

  const isDirty = Boolean(
    title.trim() || content.trim() || selectedMood || tags.length > 0,
  );

  useEffect(() => {
    const openEditor = () => setIsExpanded(true);
    window.addEventListener("journal:new-entry", openEditor);

    const params = new URLSearchParams(window.location.search);
    if (params.get("new") === "1") {
      params.delete("new");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      );
    }

    return () => window.removeEventListener("journal:new-entry", openEditor);
  }, []);

  useEffect(() => {
    if (!isExpanded) return;

    const frame = window.requestAnimationFrame(() => {
      contentRef.current?.focus({ preventScroll: true });
      if (window.matchMedia("(min-width: 768px)").matches) {
        sectionRef.current?.scrollIntoView({ block: "nearest" });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isExpanded]);

  useEffect(() => {
    if (!isExpanded) return;

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const applyOverflow = () => {
      document.body.style.overflow = mobileQuery.matches ? "hidden" : "";
    };

    applyOverflow();
    mobileQuery.addEventListener("change", applyOverflow);

    return () => {
      mobileQuery.removeEventListener("change", applyOverflow);
      document.body.style.overflow = "";
    };
  }, [isExpanded]);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setSelectedMood(null);
    setTags([]);
    setError(null);
  };

  const discard = () => {
    resetForm();
    setConfirmDiscard(false);
    setIsExpanded(false);
  };

  const handleRequestDiscard = () => {
    if (isPending) return;
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    resetForm();
    setIsExpanded(false);
  };

  const handleSubmit = () => {
    if (isPending) return;

    if (!content.trim()) {
      setError("Напишіть щось перед збереженням");
      contentRef.current?.focus();
      return;
    }

    setError(null);

    const formData = new FormData();
    if (title.trim()) formData.append("title", title.trim());
    formData.append("content", content);
    if (selectedMood) formData.append("mood", selectedMood);
    tags.forEach((tag) => formData.append("tags", tag));

    startTransition(async () => {
      const result = await createEntry(formData);

      if (result.success) {
        resetForm();
        setIsExpanded(false);
        toast.success("Запис збережено");
        onSuccess?.();
      } else {
        setError(result.error || "Щось пішло не так");
      }
    });
  };

  return (
    <>
      {isExpanded ? (
        <section
          ref={sectionRef}
          aria-label="Новий запис"
          className={cn(
            "ink-sheet motion-rise relative bg-card text-card-foreground sm:px-7 sm:pb-6 sm:pt-6",
            "max-md:fixed max-md:inset-0 max-md:z-50 max-md:flex max-md:h-dvh max-md:max-h-none max-md:flex-col max-md:overflow-hidden max-md:rounded-none max-md:p-0 max-md:shadow-none",
            getMoodClass(selectedMood ?? "calm"),
          )}
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-[max(1rem,env(safe-area-inset-top))] md:overflow-visible md:p-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="mono-kicker text-muted-foreground">Новий запис</p>
                <label
                  htmlFor={contentId}
                  className="mt-1.5 block cursor-text font-serif text-[22px] leading-[1.22] tracking-[-0.01em] text-foreground sm:text-[25px]"
                >
                  Що у вас на думці сьогодні?
                </label>
              </div>
              <button
                type="button"
                onClick={handleRequestDiscard}
                aria-label="Закрити редактор"
                title="Закрити"
                className="-mr-1 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <X aria-hidden="true" className="size-[18px]" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <Input
                value={title}
                maxLength={maxTitleLength}
                placeholder="Заголовок (необов'язково)"
                aria-label="Заголовок"
                onChange={(event) => {
                  setTitle(event.target.value);
                  setError(null);
                }}
                className="border-border/80 bg-background/50 font-medium"
              />
              <Textarea
                ref={contentRef}
                id={contentId}
                value={content}
                maxLength={maxContentLength}
                placeholder="Почніть писати…"
                aria-label="Текст запису"
                onChange={(event) => {
                  setContent(event.target.value);
                  setError(null);
                }}
                className="min-h-[170px] resize-none border-border/80 bg-background/50 font-serif text-[16.5px] leading-[1.68] md:text-[16.5px] max-md:min-h-[220px]"
              />
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                <span>Заголовок · {title.length}/120</span>
                <span aria-live="off">
                  Текст · {content.length.toLocaleString("uk-UA")}/10 000
                </span>
              </div>
            </div>

            <div className="my-4 h-px bg-border" />

            <div role="group" aria-labelledby={moodLabelId}>
              <p
                id={moodLabelId}
                className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
              >
                Настрій
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {moods.map((mood) => {
                  const active = selectedMood === mood.value;

                  return (
                    <button
                      key={mood.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedMood(active ? null : mood.value)
                      }
                      className={cn(
                        "inline-flex h-11 items-center gap-2 rounded-[10px] border px-3 text-[13px] font-medium transition-[border-color,background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                        getMoodClass(mood.value),
                        active
                          ? "mood-chip border-transparent shadow-[inset_0_0_0_2px_var(--mood-ink)]"
                          : "border-border bg-card text-muted-foreground hover:border-[var(--mood-ink)] hover:text-foreground",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="mood-dot size-2.5 shrink-0 rounded-full"
                      />
                      <span aria-hidden="true" className="text-[14px] leading-none">
                        {mood.emoji}
                      </span>
                      <span>{mood.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Теги
              </p>
              <TagInput tags={tags} onChange={setTags} disabled={isPending} />
            </div>

            {error && <FormMessage className="mt-4">{error}</FormMessage>}
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end max-md:mt-0 max-md:bg-card max-md:px-5 max-md:pb-[calc(12px+env(safe-area-inset-bottom))] max-md:pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={handleRequestDiscard}
              disabled={isPending}
              className="sm:min-w-28"
            >
              Скасувати
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className="sm:min-w-36"
            >
              {isPending ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Збереження…
                </>
              ) : (
                "Записати"
              )}
            </Button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => {
            setError(null);
            setIsExpanded(true);
          }}
          className="ink-sheet mood-calm group relative block w-full rounded-[16px] bg-card px-5 pb-5 pt-5 text-left text-card-foreground transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-paper-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-7 sm:pb-6 sm:pt-6"
        >
          <span className="flex items-start justify-between gap-4">
            <span className="min-w-0">
              <span className="block font-serif text-[22px] leading-[1.22] tracking-[-0.01em] text-foreground sm:text-[25px]">
                Що у вас на думці сьогодні?
              </span>
              <span className="mt-2 block max-w-xl font-serif text-[15.5px] leading-[1.62] text-muted-foreground sm:text-[16px]">
                Почніть писати — запис залишиться лише у вашому журналі.
              </span>
            </span>
            <span className="hidden shrink-0 items-center gap-2 rounded-[10px] bg-primary px-4 py-2.5 text-[13px] font-semibold text-primary-foreground transition-colors group-hover:bg-primary/92 sm:inline-flex">
              <PenLine aria-hidden="true" className="size-4" />
              Почати писати
            </span>
          </span>
          <span className="mt-4 flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            <span aria-hidden="true" className="mood-dot size-2 rounded-full" />
            Настрій · теги · фото
            <span className="ml-auto inline-flex items-center gap-1.5 text-primary sm:hidden">
              <PenLine aria-hidden="true" className="size-3.5" />
              Почати
            </span>
          </span>
        </button>
      )}

      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Відкинути чернетку?</AlertDialogTitle>
            <AlertDialogDescription>
              Текст, настрій і теги не будуть збережені.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              Продовжити писати
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={discard}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Відкинути
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
