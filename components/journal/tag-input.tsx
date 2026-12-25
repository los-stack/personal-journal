"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}

export function TagInput({ tags, onChange, disabled = false }: TagInputProps) {
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const addTag = () => {
    const tag = value.trim().toLocaleLowerCase("uk-UA");
    if (!tag) return;

    if (!/^[\p{L}\p{N}_ -]{1,24}$/u.test(tag)) {
      setError("Використовуйте до 24 літер, цифр, пробілів, дефісів або _");
      return;
    }
    if (tags.includes(tag)) {
      setError("Такий тег уже є");
      return;
    }
    if (tags.length >= 5) {
      setError("До запису можна додати не більше 5 тегів");
      return;
    }

    onChange([...tags, tag]);
    setValue("");
    setError(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
    }
  };

  return (
    <div className="space-y-2">
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Додані теги">
          {tags.map((tag) => (
            <li key={tag}>
              <button
                type="button"
                aria-label={`Видалити тег ${tag}`}
                disabled={disabled}
                onClick={() => {
                  onChange(tags.filter((item) => item !== tag));
                  setError(null);
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-[10px] border border-border bg-secondary px-3 text-[13px] font-medium text-secondary-foreground transition-[border-color,color,background-color] duration-150 hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-50"
              >
                <span className="max-w-[180px] truncate">#{tag}</span>
                <X aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <Input
          value={value}
          maxLength={24}
          disabled={disabled || tags.length >= 5}
          aria-label="Новий тег"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          placeholder={tags.length >= 5 ? "Досягнуто ліміт тегів" : "Додати тег"}
          onChange={(event) => {
            setValue(event.target.value);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Додати тег"
          disabled={disabled || !value.trim() || tags.length >= 5}
          onClick={addTag}
          className="shrink-0"
        >
          <Plus aria-hidden="true" className="size-4" />
        </Button>
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[12.5px] text-destructive">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-[12px] leading-relaxed text-muted-foreground">
          До 5 тегів. Підтвердіть тег клавішею Enter або кнопкою +.
        </p>
      )}
    </div>
  );
}
