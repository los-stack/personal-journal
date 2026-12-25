"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const verifySession = async () => {
      const supabase = createClient();
      const { data, error: sessionError } = await supabase.auth.getUser();
      setHasRecoverySession(Boolean(data.user) && !sessionError);
      setIsLoading(false);
    };

    void verifySession();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Пароль має містити щонайменше 6 символів");
      return;
    }
    if (password !== confirmPassword) {
      setError("Паролі не співпадають");
      return;
    }

    setIsSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setIsSaving(false);

    if (updateError) {
      setError(
        "Не вдалося змінити пароль. Запросіть нове посилання для відновлення.",
      );
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <AuthShell
      kicker="Безпека акаунта"
      title="Новий пароль"
      subtitle="Оберіть новий пароль для входу в журнал."
      footer={
        <p className="text-center">
          Потрібен новий вхід?{" "}
          <AuthLink href="/auth/login">Повернутися до входу</AuthLink>
        </p>
      }
    >
      {isLoading ? (
        <div role="status" aria-label="Перевірка посилання">
          <span className="sr-only">Перевіряємо посилання…</span>
          <div aria-hidden="true" className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-24 rounded-[4px]" />
              <Skeleton className="h-11 w-full rounded-[10px]" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-36 rounded-[4px]" />
              <Skeleton className="h-11 w-full rounded-[10px]" />
            </div>
            <Skeleton className="h-11 w-full rounded-[10px]" />
          </div>
        </div>
      ) : !hasRecoverySession ? (
        <div className="space-y-4">
          <FormMessage type="info">
            Посилання недійсне або застаріло. Запросіть нове, щоб змінити
            пароль.
          </FormMessage>
          <Button asChild className="w-full">
            <Link href="/auth/forgot-password">
              Запросити нове посилання
            </Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="password">Новий пароль</Label>
            <PasswordInput
              id="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Мінімум 6 символів"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Повторіть новий пароль</Label>
            <PasswordInput
              id="confirm-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Повторіть пароль"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>

          {error && <FormMessage>{error}</FormMessage>}

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Збереження…
              </>
            ) : (
              "Зберегти пароль"
            )}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
