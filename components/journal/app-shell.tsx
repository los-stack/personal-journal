"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Lock,
  LogOut,
  Plus,
  Settings,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";
import { ThemeToggle } from "./theme-toggle";

interface AppShellProps {
  displayName?: string;
  entryCount?: number;
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (pathname: string) => boolean;
}

const navItems: NavItem[] = [
  {
    href: "/",
    label: "Журнал",
    icon: BookOpen,
    match: (pathname) => pathname === "/",
  },
  {
    href: "/calendar",
    label: "Календар",
    icon: CalendarDays,
    match: (pathname) => pathname.startsWith("/calendar"),
  },
  {
    href: "/insights",
    label: "Огляд",
    icon: BarChart3,
    match: (pathname) => pathname.startsWith("/insights"),
  },
  {
    href: "/settings",
    label: "Налаштування",
    icon: Settings,
    match: (pathname) => pathname.startsWith("/settings"),
  },
];

function getInitials(displayName: string) {
  return displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase("uk-UA");
}

export function AppShell({
  displayName = "",
  entryCount,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const initials = getInitials(displayName);

  const handleNewEntry = () => {
    if (pathname === "/") {
      window.dispatchEvent(new CustomEvent("journal:new-entry"));
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? "auto" : "smooth",
      });
      return;
    }
    router.push("/?new=1");
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  const avatar = initials ? (
    <span className="rail-avatar">{initials}</span>
  ) : (
    <span className="rail-avatar">
      <UserRound aria-hidden="true" className="size-4" />
    </span>
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Перейти до вмісту
      </a>

      <aside className="app-sidebar fixed inset-y-0 left-0 z-30 hidden flex-col px-4 pb-5 pt-6 lg:flex">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e3a3f]"
        >
          <BrandMark className="size-10 max-[1279px]:size-9" />
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-[17px] font-semibold leading-[1.05] tracking-[-0.025em] text-[color:var(--rail-fg)] min-[1280px]:text-[19px]">
              Personal Journal
            </span>
            <span className="mt-1 block whitespace-nowrap font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[color:var(--rail-muted)] min-[1280px]:text-[9.5px] min-[1280px]:tracking-[0.16em]">
              Особистий щоденник
            </span>
          </span>
        </Link>

        <nav
          aria-label="Основна навігація"
          className="mt-9 flex flex-col gap-1"
        >
          {navItems.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="rail-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e3a3f]"
              >
                <Icon aria-hidden="true" className="size-[18px] shrink-0" />
                <span>{item.label}</span>
                {item.href === "/" && typeof entryCount === "number" && (
                  <span className="rail-count ml-auto font-mono text-[11px] font-medium tabular-nums text-[color:var(--rail-muted)]">
                    {entryCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleNewEntry}
          className="rail-new mt-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e3a3f]"
        >
          <Plus aria-hidden="true" className="size-4" />
          Новий запис
        </button>

        <div className="mt-auto pt-6">
          <div className="rail-note">
            <p className="text-[13.5px] font-semibold text-[color:var(--rail-fg)]">
              Ваші записи — тільки ваші.
            </p>
            <p className="mt-1 text-[12px] leading-[1.5] text-[color:var(--rail-muted)]">
              Приватний щоденник для щоденних думок, без стрічки новин і зайвого
              шуму.
            </p>
          </div>

          <div className="rail-foot mt-3.5">
            <div className="flex min-h-11 items-center justify-between gap-2 pl-2">
              <span className="mono-kicker text-[color:var(--rail-muted)]">
                Тема
              </span>
              <ThemeToggle tone="rail" />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="rail-user w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e3a3f]"
                >
                  {avatar}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-[color:var(--rail-fg)]">
                      {displayName || "Ваш профіль"}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[color:var(--rail-muted)]">
                      <Lock aria-hidden="true" className="size-3" />
                      Лише для вас
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-[color:var(--rail-muted)]"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel className="px-2.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Акаунт
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings aria-hidden="true" />
                    Налаштування
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => void handleSignOut()}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut aria-hidden="true" />
                  Вийти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b border-border bg-background px-4 lg:hidden">
        <Link
          href="/"
          className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandMark className="size-9 rounded-[10px]" />
          <span className="truncate text-[17px] font-semibold tracking-[-0.02em]">
            Personal Journal
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-0.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleNewEntry}
            aria-label="Новий запис"
            title="Новий запис"
            className="inline-flex size-11 items-center justify-center rounded-[10px] text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus aria-hidden="true" className="size-5" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Меню профілю"
                className="inline-flex size-11 items-center justify-center rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-[12px] font-semibold text-primary-foreground">
                  {initials || <UserRound aria-hidden="true" className="size-4" />}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="px-2.5 py-1.5">
                <span className="block truncate text-[13.5px] font-semibold text-foreground">
                  {displayName || "Ваш профіль"}
                </span>
                <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  Лише для вас
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings aria-hidden="true" />
                  Налаштування
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => void handleSignOut()}
                className="text-destructive focus:text-destructive"
              >
                <LogOut aria-hidden="true" />
                Вийти
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="app-frame">
        <main id="main-content" tabIndex={-1} className="app-main outline-none">
          {children}
        </main>
      </div>

      <nav
        aria-label="Мобільна навігація"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card px-2 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
      >
        {navItems.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[10px] pt-1 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 h-[3px] w-7 rounded-full bg-brass transition-opacity duration-150",
                  active ? "opacity-100" : "opacity-0",
                )}
              />
              <Icon aria-hidden="true" className="size-[19px]" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
