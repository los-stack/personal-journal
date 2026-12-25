"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    const supabase = createClient();
    const redirectTo = new URL(
      "/auth/callback?next=/auth/update-password",
      window.location.origin,
    ).toString();
    const { error: requestError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo },
    );

    setIsLoading(false);

    if (requestError) {
      setError(
        "Не вдалося надіслати лист. Перевірте адресу та спробуйте ще раз.",
      );
      return;
    }

    setIsSent(true);
  };

  return (
    <AuthShell
      kicker="Відновлення доступу"
      title="Відновлення пароля"
      subtitle="Вкажіть email, пов’язаний з акаунтом, і ми надішлемо посилання для зміни пароля."
      footer={
        <p className="text-center">
          Згадали пароль?{" "}
          <AuthLink href="/auth/login">Увійти</AuthLink>
        </p>
      }
    >
      {isSent ? (
        <div
          role="status"
          aria-live="polite"
          className="ink-sheet mood-calm flex flex-col items-center px-5 py-7 text-center"
        >
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-secondary text-primary">
            <MailCheck aria-hidden="true" className="size-5" />
          </span>
          <p className="mt-4 max-w-xs text-[14px] leading-[1.65] text-muted-foreground">
            Якщо акаунт із цією адресою існує, на неї надійде посилання для
            зміни пароля.
          </p>
          <Button
            type="button"
            className="mt-5 w-full"
            onClick={() => router.push("/auth/login")}
          >
            Повернутися до входу
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="vasha@poshta.ua"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {error && <FormMessage>{error}</FormMessage>}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Надсилання…
              </>
            ) : (
              "Надіслати посилання"
            )}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
