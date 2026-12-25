"use client";

import {
  useEffect,
  useId,
  useState,
  useTransition,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { toast } from "sonner";
import {
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Trash2,
  X,
} from "lucide-react";
import type { JournalEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormMessage } from "@/components/ui/form-message";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  addEntryImage,
  deleteEntry,
  deleteEntryImage,
  setEntryPinned,
  updateEntry,
} from "@/lib/actions";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  formatEntryDate,
  getMood,
  getMoodClass,
  moods,
} from "./moods";
import { TagInput } from "./tag-input";

interface EntryCardProps {
  entry: JournalEntry;
  onUpdate?: () => void;
}

const maxSourceImageSize = 20 * 1024 * 1024;
const maxUploadedImageSize = 4 * 1024 * 1024;
const maxImagesPerEntry = 3;
const supportedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function formatFullDateTime(iso: string) {
  const date = new Date(iso);
  const dateLabel = date
    .toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .replace(/\s*р\.$/, "");
  const timeLabel = date.toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateLabel} · ${timeLabel}`;
}

async function optimizeImage(file: File): Promise<File> {
  if (!supportedImageTypes.has(file.type)) {
    throw new Error("Оберіть фото у форматі JPG, PNG або WebP.");
  }
  if (file.size > maxSourceImageSize) {
    throw new Error("Оригінал фото не має перевищувати 20 МБ.");
  }
  if (typeof createImageBitmap !== "function") {
    throw new Error("Браузер не підтримує оптимізацію фото.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Не вдалося прочитати файл як зображення.");
  }

  const maxDimension = 1600;
  const scale = Math.min(
    1,
    maxDimension / bitmap.width,
    maxDimension / bitmap.height,
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");

  try {
    if (!context) throw new Error("Не вдалося підготувати фото до завантаження.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) =>
          result
            ? resolve(result)
            : reject(new Error("Не вдалося оптимізувати фото.")),
        "image/webp",
        0.82,
      );
    });

    if (!supportedImageTypes.has(blob.type)) {
      throw new Error("Браузер не зміг перетворити фото у підтримуваний формат.");
    }
    if (blob.size > maxUploadedImageSize) {
      throw new Error(
        "Оптимізоване фото перевищує 4 МБ. Спробуйте менше зображення.",
      );
    }

    const extension =
      blob.type === "image/png"
        ? "png"
        : blob.type === "image/jpeg"
          ? "jpg"
          : "webp";
    return new File([blob], `journal-image.${extension}`, { type: blob.type });
  } finally {
    bitmap.close();
    canvas.width = 0;
    canvas.height = 0;
  }
}

function formatFileSize(size: number) {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} МБ`
    : `${Math.max(1, Math.round(size / 1024))} КБ`;
}

export function EntryCard({ entry, onUpdate }: EntryCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<string | null>(null);
  const [title, setTitle] = useState(entry.title || "");
  const [content, setContent] = useState(entry.content);
  const [editMood, setEditMood] = useState<string | null>(entry.mood ?? null);
  const [tags, setTags] = useState(entry.tags ?? []);
  const [refreshedImageIds, setRefreshedImageIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);
  const imageInputId = useId();
  const editTitleId = useId();
  const editContentId = useId();
  const editMoodLabelId = useId();
  const mood = getMood(entry.mood);
  const images = entry.images ?? [];
  const hasDetails = (entry.tags?.length ?? 0) > 0 || images.length > 0;

  useEffect(() => {
    if (isEditing) return;
    setTitle(entry.title || "");
    setContent(entry.content);
    setEditMood(entry.mood ?? null);
    setTags(entry.tags ?? []);
  }, [entry, isEditing]);

  const openEntry = () => {
    setActionError(null);
    setIsEditing(false);
    setIsOpen(true);
  };

  const startEditing = () => {
    setTitle(entry.title || "");
    setContent(entry.content);
    setEditMood(entry.mood ?? null);
    setTags(entry.tags ?? []);
    setActionError(null);
    setIsEditing(true);
    setIsOpen(true);
  };

  const handleCancelEdit = () => {
    setTitle(entry.title || "");
    setContent(entry.content);
    setEditMood(entry.mood ?? null);
    setTags(entry.tags ?? []);
    setActionError(null);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (!content.trim()) {
      setActionError("Напишіть щось перед збереженням");
      return;
    }

    setActionError(null);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    if (editMood) formData.append("mood", editMood);
    tags.forEach((tag) => formData.append("tags", tag));

    startTransition(async () => {
      const result = await updateEntry(entry.id, formData);
      if (result.success) {
        setIsEditing(false);
        toast.success("Зміни збережено");
        onUpdate?.();
      } else {
        setActionError(result.error || "Не вдалося оновити запис");
      }
    });
  };

  const handleTogglePinned = () => {
    setActionError(null);
    startTransition(async () => {
      const result = await setEntryPinned(entry.id, !entry.is_pinned);
      if (result.success) {
        toast.success(
          entry.is_pinned ? "Запис відкріплено" : "Запис закріплено",
        );
        onUpdate?.();
      } else {
        setActionError(result.error || "Не вдалося змінити закріплення запису");
      }
    });
  };

  const handleImageFiles = (files: File[]) => {
    if (files.length === 0) return;
    const remainingSlots = maxImagesPerEntry - images.length;
    if (files.length > remainingSlots) {
      setActionError(`До запису можна додати ще ${remainingSlots} фото.`);
      return;
    }

    setActionError(null);
    setUploadStatus(null);
    let uploadedCount = 0;
    let registrationMayHaveCompleted = false;
    const supabase = createSupabaseClient();
    startTransition(async () => {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError || !session) {
        setActionError("Сесію завершено. Увійдіть знову та спробуйте ще раз.");
        return;
      }

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        let storagePath: string | null = null;
        let wasUploaded = false;
        let registrationStarted = false;
        try {
          setUploadStatus(`Оптимізуємо фото ${index + 1} з ${files.length}…`);
          const optimizedFile = await optimizeImage(file);
          const extension =
            optimizedFile.type === "image/png"
              ? "png"
              : optimizedFile.type === "image/jpeg"
                ? "jpg"
                : "webp";

          storagePath = `${session.user.id}/${entry.id}/${crypto.randomUUID()}.${extension}`;
          setUploadStatus(
            `Передаємо фото ${index + 1} з ${files.length} · ${formatFileSize(optimizedFile.size)}`,
          );
          const { error: uploadError } = await supabase.storage
            .from("journal-entry-images")
            .upload(storagePath, optimizedFile, {
              contentType: optimizedFile.type,
              cacheControl: "3600",
              upsert: false,
            });
          if (uploadError) {
            console.error("Error uploading journal image:", uploadError);
            throw new Error(
              "Не вдалося завантажити фото. Перевірте, що SQL-міграцію фото застосовано в Supabase.",
            );
          }
          wasUploaded = true;

          registrationStarted = true;
          const result = await addEntryImage(entry.id, storagePath);
          if (!result.success) {
            const { error: cleanupError } = await supabase.storage
              .from("journal-entry-images")
              .remove([storagePath]);
            if (cleanupError) {
              console.error(
                "Error cleaning up an unregistered journal image:",
                cleanupError,
              );
            }
            wasUploaded = false;
            setActionError(result.error || "Не вдалося додати фото.");
            break;
          }
          wasUploaded = false;
          uploadedCount += 1;
        } catch (error) {
          if (registrationStarted) registrationMayHaveCompleted = true;
          if (storagePath && wasUploaded && !registrationStarted) {
            const { error: cleanupError } = await supabase.storage
              .from("journal-entry-images")
              .remove([storagePath]);
            if (cleanupError) {
              console.error(
                "Error cleaning up an unregistered journal image:",
                cleanupError,
              );
            }
          }
          setActionError(
            error instanceof Error ? error.message : "Не вдалося обробити фото.",
          );
          break;
        }
      }

      setUploadStatus(null);
      if (uploadedCount > 0) toast.success("Фото додано");
      if (uploadedCount > 0 || registrationMayHaveCompleted) onUpdate?.();
    });
  };

  const handleImageSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.target.value = "";
    handleImageFiles(files);
  };

  const handleImageDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDraggingImage(false);
    if (!isPending) handleImageFiles(Array.from(event.dataTransfer.files));
  };

  const handleImageDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!isPending) setIsDraggingImage(true);
  };

  const handleImageDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    if (
      !event.relatedTarget ||
      !event.currentTarget.contains(event.relatedTarget as Node)
    ) {
      setIsDraggingImage(false);
    }
  };

  const handleDeleteImage = () => {
    if (!imageToDelete) return;

    setActionError(null);
    startTransition(async () => {
      const result = await deleteEntryImage(imageToDelete);
      if (result.success) {
        setImageToDelete(null);
        toast.success("Фото видалено");
        onUpdate?.();
      } else {
        setActionError(result.error || "Не вдалося видалити фото.");
      }
    });
  };

  const handleDelete = () => {
    setActionError(null);
    startTransition(async () => {
      const result = await deleteEntry(entry.id);
      if (result.success) {
        setShowDeleteDialog(false);
        setIsOpen(false);
        setIsEditing(false);
        toast.success("Запис видалено");
        onUpdate?.();
      } else {
        setActionError(result.error || "Не вдалося видалити запис");
      }
    });
  };

  const cardClassName = cn(
    "ink-sheet group relative bg-card text-card-foreground transition-shadow duration-200 hover:shadow-paper-lg",
    getMoodClass(entry.mood),
  );

  return (
    <>
      <article className={cardClassName}>
        {entry.is_pinned && (
          <span
            aria-hidden="true"
            className="absolute right-3 top-0 z-10 h-10 w-[7px] rounded-b-[4px] bg-brass"
          />
        )}

        <div className="px-5 pb-4 pt-4 sm:px-7 sm:pb-5 sm:pt-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <time
                dateTime={entry.created_at}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground"
              >
                {formatEntryDate(entry.created_at)}
              </time>
              {mood && (
                <span
                  className={cn(
                    "mood-pill inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[12px] font-semibold",
                    getMoodClass(entry.mood),
                  )}
                >
                  <span aria-hidden="true">{mood.emoji}</span>
                  {mood.label}
                </span>
              )}
              {entry.is_pinned && (
                <span className="inline-flex items-center gap-1 rounded-[6px] bg-brass-soft px-2 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-brass-ink">
                  <Pin aria-hidden="true" className="size-3" />
                  Закріплено
                </span>
              )}
            </div>

            <div className="-mr-2 -mt-1 flex shrink-0 items-center pr-3">
              <button
                type="button"
                onClick={handleTogglePinned}
                disabled={isPending}
                aria-pressed={entry.is_pinned}
                aria-label={
                  entry.is_pinned ? "Відкріпити запис" : "Закріпити запис"
                }
                title={entry.is_pinned ? "Відкріпити" : "Закріпити"}
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  entry.is_pinned
                    ? "text-brass-ink hover:bg-brass-soft"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {entry.is_pinned ? (
                  <PinOff aria-hidden="true" className="size-4" />
                ) : (
                  <Pin aria-hidden="true" className="size-4" />
                )}
              </button>
              <button
                type="button"
                onClick={startEditing}
                aria-label="Редагувати запис"
                title="Редагувати"
                className="inline-flex size-11 items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Pencil aria-hidden="true" className="size-4" />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Інші дії із записом"
                    title="Більше"
                    className="inline-flex size-11 items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:text-foreground"
                  >
                    <MoreHorizontal aria-hidden="true" className="size-[18px]" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={openEntry}>
                    Відкрити запис
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      setActionError(null);
                      setShowDeleteDialog(true);
                    }}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    Видалити
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <button
            type="button"
            onClick={openEntry}
            aria-label={`Відкрити запис${entry.title ? `: ${entry.title}` : ""}`}
            aria-haspopup="dialog"
            className="mt-2.5 block w-full cursor-pointer rounded-[10px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {entry.title && (
              <h3 className="text-[19px] font-semibold leading-[1.28] tracking-[-0.018em] text-foreground sm:text-[20px]">
                {entry.title}
              </h3>
            )}
            <p
              className={cn(
                "line-clamp-3 whitespace-pre-line font-serif text-[16px] leading-[1.66] text-foreground/90 sm:text-[16.5px]",
                entry.title && "mt-1.5",
              )}
            >
              {entry.content}
            </p>
          </button>

          {hasDetails && (
            <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[12.5px] text-muted-foreground">
              {entry.tags?.length > 0 && (
                <ul
                  aria-label="Теги запису"
                  className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
                >
                  {entry.tags.map((tag) => (
                    <li key={tag} className="font-medium">
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}
              {images.length > 0 && (
                <span className="ml-auto inline-flex items-center gap-1.5 rounded-[7px] bg-secondary px-2.5 py-1 text-[12px] font-medium text-secondary-foreground">
                  <ImageIcon aria-hidden="true" className="size-3.5" />
                  {images.length} фото
                </span>
              )}
            </div>
          )}
        </div>
      </article>

      <Sheet
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            setIsEditing(false);
            setActionError(null);
            setUploadStatus(null);
            setIsDraggingImage(false);
          }
        }}
      >
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 p-0 sm:max-w-[560px]"
        >
          <SheetTitle className="sr-only">
            {isEditing
              ? "Редагування запису"
              : entry.title || "Запис із журналу"}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Повний текст запису, настрій, теги та фото.
          </SheetDescription>

          <div className="flex min-h-0 flex-1 flex-col">
            <header className="shrink-0 border-b border-border bg-card px-5 pb-4 pr-16 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-7 sm:pb-5 sm:pr-16 sm:pt-6">
              <div className="flex flex-wrap items-center gap-2">
                <time
                  dateTime={entry.created_at}
                  className="font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground"
                >
                  {formatFullDateTime(entry.created_at)}
                </time>
                {mood && !isEditing && (
                  <span
                    className={cn(
                      "mood-pill inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[12px] font-semibold",
                      getMoodClass(entry.mood),
                    )}
                  >
                    <span aria-hidden="true">{mood.emoji}</span>
                    {mood.label}
                  </span>
                )}
                {entry.is_pinned && !isEditing && (
                  <span className="inline-flex items-center gap-1 rounded-[6px] bg-brass-soft px-2 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-brass-ink">
                    <Pin aria-hidden="true" className="size-3" />
                    Закріплено
                  </span>
                )}
              </div>

              {isEditing ? (
                <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-foreground">
                  Редагування запису
                </h2>
              ) : (
                entry.title && (
                  <h2 className="mt-2 text-[24px] font-semibold leading-[1.2] tracking-[-0.022em] text-foreground">
                    {entry.title}
                  </h2>
                )
              )}

              {!isEditing && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={startEditing}
                  >
                    <Pencil aria-hidden="true" className="size-4" />
                    Редагувати
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleTogglePinned}
                    disabled={isPending}
                    aria-pressed={entry.is_pinned}
                  >
                    {entry.is_pinned ? (
                      <PinOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Pin aria-hidden="true" className="size-4" />
                    )}
                    {entry.is_pinned ? "Відкріпити" : "Закріпити"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setActionError(null);
                      setShowDeleteDialog(true);
                    }}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Видалити
                  </Button>
                </div>
              )}
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {actionError && !showDeleteDialog && !imageToDelete && (
                <FormMessage className="mb-4">{actionError}</FormMessage>
              )}

              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor={editTitleId}>Заголовок</Label>
                    <Input
                      id={editTitleId}
                      value={title}
                      maxLength={120}
                      placeholder="Заголовок (необов'язково)"
                      onChange={(event) => {
                        setTitle(event.target.value);
                        setActionError(null);
                      }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={editContentId}>Текст запису</Label>
                    <Textarea
                      id={editContentId}
                      value={content}
                      maxLength={10000}
                      onChange={(event) => {
                        setContent(event.target.value);
                        setActionError(null);
                      }}
                      className="min-h-[220px] resize-y font-serif text-[16px] leading-[1.68]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                    <span>Заголовок · {title.length}/120</span>
                    <span>
                      Текст · {content.length.toLocaleString("uk-UA")}/10 000
                    </span>
                  </div>

                  <div role="group" aria-labelledby={editMoodLabelId}>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        id={editMoodLabelId}
                        className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        Настрій
                      </p>
                      {editMood && (
                        <button
                          type="button"
                          onClick={() => setEditMood(null)}
                          className="inline-flex h-11 items-center gap-1 rounded-[8px] px-2 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X aria-hidden="true" className="size-3.5" />
                          Прибрати
                        </button>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {moods.map((moodOption) => {
                        const active = editMood === moodOption.value;

                        return (
                          <button
                            key={moodOption.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setEditMood(active ? null : moodOption.value)
                            }
                            className={cn(
                              "inline-flex h-11 items-center gap-2 rounded-[10px] border px-3 text-[13px] font-medium transition-[border-color,background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                              getMoodClass(moodOption.value),
                              active
                                ? "mood-chip border-transparent shadow-[inset_0_0_0_2px_var(--mood-ink)]"
                                : "border-border bg-card text-muted-foreground hover:border-[var(--mood-ink)] hover:text-foreground",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className="mood-dot size-2.5 shrink-0 rounded-full"
                            />
                            <span
                              aria-hidden="true"
                              className="text-[14px] leading-none"
                            >
                              {moodOption.emoji}
                            </span>
                            <span>{moodOption.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-[11.5px] text-muted-foreground">
                      Натисніть на вибраний настрій, щоб прибрати його.
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                      Теги
                    </p>
                    <TagInput
                      tags={tags}
                      onChange={setTags}
                      disabled={isPending}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="whitespace-pre-wrap font-serif text-[17px] leading-[1.72] text-foreground/95 [overflow-wrap:anywhere]">
                    {entry.content}
                  </p>

                  {entry.tags?.length > 0 && (
                    <div>
                      <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        Теги
                      </h3>
                      <ul
                        aria-label="Теги запису"
                        className="mt-2 flex flex-wrap gap-2"
                      >
                        {entry.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-[8px] border border-border bg-secondary px-2.5 py-1.5 text-[12.5px] font-medium text-secondary-foreground"
                          >
                            #{tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <section aria-label="Фото до запису" className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        Фото
                      </h3>
                      <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                        {images.length}/{maxImagesPerEntry}
                      </span>
                    </div>

                    {images.length > 0 && (
                      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {images.map((image, index) => (
                          <li
                            key={image.id}
                            className="group/image relative aspect-square overflow-hidden rounded-[12px] border border-border bg-muted"
                          >
                            <a
                              href={image.url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Відкрити фото ${index + 1} у новій вкладці`}
                              className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                            >
                              <img
                                src={image.url}
                                alt={`Фото ${index + 1} до запису`}
                                loading="lazy"
                                className="size-full object-cover transition-transform duration-200 group-hover/image:scale-[1.03]"
                                onError={() => {
                                  if (refreshedImageIds.has(image.id)) return;
                                  setRefreshedImageIds((current) => {
                                    const next = new Set(current);
                                    next.add(image.id);
                                    return next;
                                  });
                                  onUpdate?.();
                                }}
                              />
                            </a>
                            <Button
                              type="button"
                              variant="secondary"
                              size="icon"
                              aria-label={`Видалити фото ${index + 1}`}
                              title="Видалити фото"
                              disabled={isPending}
                              onClick={() => {
                                setActionError(null);
                                setImageToDelete(image.id);
                              }}
                              className="absolute right-2 top-2 border border-border bg-card text-foreground shadow-paper hover:bg-card sm:opacity-0 sm:group-hover/image:opacity-100 sm:group-focus-within/image:opacity-100"
                            >
                              <X aria-hidden="true" className="size-4" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}

                    {images.length < maxImagesPerEntry ? (
                      <label
                        htmlFor={imageInputId}
                        onDragOver={handleImageDragOver}
                        onDragLeave={handleImageDragLeave}
                        onDrop={handleImageDrop}
                        className={cn(
                          "group/upload flex cursor-pointer items-center gap-3 rounded-[12px] border border-dashed p-3.5 transition-[border-color,background-color,box-shadow] duration-150 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card",
                          isDraggingImage
                            ? "border-primary bg-primary/10"
                            : "border-border bg-background/40 hover:border-primary/60 hover:bg-accent/60",
                          isPending && "pointer-events-none opacity-70",
                        )}
                      >
                        <input
                          id={imageInputId}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          className="sr-only"
                          aria-label="Оберіть фото до запису"
                          disabled={isPending}
                          onChange={handleImageSelected}
                        />
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                          {isPending ? (
                            <Loader2
                              aria-hidden="true"
                              className="size-5 animate-spin"
                            />
                          ) : (
                            <ImagePlus aria-hidden="true" className="size-5" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            role={uploadStatus ? "status" : undefined}
                            aria-live="polite"
                            className="block text-[13.5px] font-medium text-foreground"
                          >
                            {uploadStatus ||
                              (images.length === 0
                                ? "Додати фото"
                                : "Додати ще фото")}
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">
                            Перетягніть файл або оберіть · JPG, PNG, WebP до 20
                            МБ · оптимізується автоматично
                          </span>
                        </span>
                      </label>
                    ) : (
                      <p className="text-[12px] text-muted-foreground">
                        Досягнуто ліміт: 3 фото на запис.
                      </p>
                    )}
                  </section>
                </div>
              )}
            </div>

            {isEditing && (
              <footer className="shrink-0 border-t border-border bg-card px-5 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 sm:px-7">
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleCancelEdit}
                    disabled={isPending}
                    className="sm:min-w-28"
                  >
                    Скасувати
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSave}
                    disabled={isPending}
                    className="sm:min-w-36"
                  >
                    {isPending ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="size-4 animate-spin"
                        />
                        Збереження…
                      </>
                    ) : (
                      "Зберегти"
                    )}
                  </Button>
                </div>
              </footer>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={showDeleteDialog}
        onOpenChange={(open) => {
          if (!open && isPending) return;
          setShowDeleteDialog(open);
          setActionError(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити запис?</AlertDialogTitle>
            <AlertDialogDescription>
              Ця дія незворотна. Запис і його фото буде видалено назавжди.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {actionError && <FormMessage>{actionError}</FormMessage>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Видалення…
                </>
              ) : (
                "Видалити"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={imageToDelete !== null}
        onOpenChange={(open) => {
          if (!open && isPending) return;
          if (!open) {
            setImageToDelete(null);
            setActionError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити фото?</AlertDialogTitle>
            <AlertDialogDescription>
              Фото буде остаточно видалено зі сховища.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {actionError && <FormMessage>{actionError}</FormMessage>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleDeleteImage();
              }}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Видалення…
                </>
              ) : (
                "Видалити фото"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
