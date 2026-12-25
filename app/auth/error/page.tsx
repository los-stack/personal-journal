import Link from "next/link";
import { AuthLink } from "@/components/auth/auth-link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";

export default function AuthErrorPage() {
  return (
    <AuthShell
      kicker="Авторизація"
      title="Помилка авторизації"
      subtitle="Не вдалося завершити вхід або підтвердження."
      footer={
        <p className="text-center">
          Немає акаунту?{" "}
          <AuthLink href="/auth/sign-up">Зареєструватися</AuthLink>
        </p>
      }
    >
      <div className="paper-panel p-5 sm:p-6">
        <FormMessage>
          Посилання може бути недійсним або застарілим. Спробуйте увійти ще раз
          або запросіть новий лист.
        </FormMessage>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Button asChild className="w-full">
            <Link href="/auth/login">Спробувати ще раз</Link>
          </Button>
          <Button variant="outline" asChild className="w-full">
            <Link href="/auth/forgot-password">Відновити пароль</Link>
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
