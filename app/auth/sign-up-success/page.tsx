import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";

export default function SignUpSuccessPage() {
  return (
    <AuthShell
      kicker="Майже готово"
      title="Перевірте вашу пошту"
      subtitle="Залишився один крок, щоб почати вести журнал."
      footer={
        <p className="text-center">
          Вже підтвердили email?{" "}
          <AuthLink href="/auth/login">Увійти</AuthLink>
        </p>
      }
    >
      <div
        role="status"
        className="ink-sheet mood-calm flex flex-col items-center px-5 py-7 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-[14px] bg-secondary text-primary">
          <Mail aria-hidden="true" className="size-5" />
        </span>
        <p className="mt-4 max-w-xs text-[14px] leading-[1.65] text-muted-foreground">
          Ми надіслали вам листа з посиланням для підтвердження акаунту.
          Перевірте вашу поштову скриньку та натисніть на посилання.
        </p>
        <Button variant="outline" asChild className="mt-5 w-full">
          <Link href="/auth/login">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Повернутися до входу
          </Link>
        </Button>
      </div>
    </AuthShell>
  );
}
