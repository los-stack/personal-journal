"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { createClient } from "@/lib/supabase/client";

const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL;
const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
const isDemoEnabled = Boolean(demoEmail && demoPassword);

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    "credentials" | "demo" | null
  >(null);
  const router = useRouter();
  const isBusy = pendingAction !== null;
  const isSubmitting = pendingAction === "credentials";
  const isDemoSubmitting = pendingAction === "demo";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setDemoError(null);
    setPendingAction("credentials");

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError("Невірний email або пароль");
      setPendingAction(null);
      return;
    }

    router.push("/");
    router.refresh();
  };

  const handleDemoSubmit = async () => {
    if (!demoEmail || !demoPassword) return;

    setError(null);
    setDemoError(null);
    setPendingAction("demo");

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    });

    if (signInError) {
      setDemoError("Не вдалося увійти в демо-акаунт. Спробуйте ще раз.");
      setPendingAction(null);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <AuthShell
      kicker="Вхід до журналу"
      title="Вітаємо знову"
      subtitle="Увійдіть, щоб повернутися до своїх записів."
      footer={
        <p className="text-center">
          Немає акаунту?{" "}
          <AuthLink href="/auth/sign-up">Зареєструватися</AuthLink>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="vasha@poshta.ua"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Пароль</Label>
            <AuthLink
              href="/auth/forgot-password"
              className="text-[12.5px]"
            >
              Забули пароль?
            </AuthLink>
          </div>
          <PasswordInput
            id="password"
            placeholder="Введіть пароль"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        {error && <FormMessage>{error}</FormMessage>}

        <Button type="submit" className="w-full" disabled={isBusy}>
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Вхід…
            </>
          ) : (
            "Увійти"
          )}
        </Button>
      </form>

      {isDemoEnabled && (
        <div className="mt-6">
          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            <span className="mono-kicker text-muted-foreground">або</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="ink-sheet mood-calm mt-4 px-5 py-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-secondary text-primary">
                <Sparkles aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="mono-kicker text-muted-foreground">
                  Демо-доступ
                </p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">
                  Спільний журнал із прикладами записів — подивіться інтерфейс
                  без реєстрації.
                </p>
              </div>
            </div>

            {demoError && (
              <div className="mt-3">
                <FormMessage>{demoError}</FormMessage>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              className="mt-3.5 w-full"
              onClick={handleDemoSubmit}
              disabled={isBusy}
            >
              {isDemoSubmitting ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Вхід у демо…
                </>
              ) : (
                "Увійти в демо"
              )}
            </Button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
