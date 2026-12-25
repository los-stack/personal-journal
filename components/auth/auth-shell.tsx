import Link from "next/link";
import { Check } from "lucide-react";
import { BrandMark } from "@/components/journal/brand-mark";
import { ThemeToggle } from "@/components/journal/theme-toggle";

interface AuthShellProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const features = [
  "Записи з настроєм, тегами та фото",
  "Експорт у Markdown і друк або PDF",
  "Доступ лише до власних записів",
  "Без стрічки новин і публічних профілів",
];

export function AuthShell({
  kicker = "Особистий щоденник",
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <aside className="auth-rail relative hidden flex-col justify-between overflow-hidden px-12 py-10 lg:flex xl:px-16">
        <span
          aria-hidden="true"
          className="absolute right-12 top-0 h-28 w-2 rounded-b-[4px] bg-[#c9a227]"
        />
        <Link
          href="/"
          className="relative flex w-fit items-center gap-3 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a441] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0e3a3f]"
        >
          <BrandMark />
          <span className="min-w-0">
            <span className="block text-[21px] font-semibold leading-[1.05] tracking-[-0.025em] text-[color:var(--rail-fg)]">
              Personal Journal
            </span>
            <span className="mt-1 block font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-[color:var(--rail-muted)]">
              Особистий щоденник
            </span>
          </span>
        </Link>

        <div className="relative max-w-md py-10">
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#d9a441]">
            Приватність за замовчуванням
          </p>
          <p className="mt-4 font-serif text-[38px] leading-[1.14] tracking-[-0.015em] text-[color:var(--rail-fg)] xl:text-[44px]">
            Записи, які залишаються вашими.
          </p>
          <p className="mt-4 text-[15px] leading-[1.65] text-[color:var(--rail-muted)]">
            Personal Journal — тихий простір для щоденних думок українською.
            Ваші записи зберігаються в акаунті й доступні лише вам.
          </p>
          <ul className="mt-8 space-y-3.5">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 text-[13.5px] leading-[1.5] text-[color:var(--rail-fg)]"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#d9a441]/15 text-[#d9a441]">
                  <Check aria-hidden="true" className="size-3" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[color:var(--rail-muted)]">
          Без стрічки новин. Без зайвого шуму.
        </p>
      </aside>

      <main className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-10">
        <div className="absolute right-5 top-4 hidden lg:right-10 lg:top-7 lg:block">
          <ThemeToggle />
        </div>

        <div className="flex items-center justify-between gap-3 lg:hidden">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark className="size-9 rounded-[10px]" />
            <span className="truncate text-[17px] font-semibold tracking-[-0.02em]">
              Personal Journal
            </span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center py-8 lg:py-10">
          <div className="w-full max-w-[400px]">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-muted-foreground">
              {kicker}
            </p>
            <h1 className="mt-2.5 text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] text-foreground sm:text-[32px]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            )}

            <div className="mt-7">{children}</div>

            {footer && (
              <div className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
