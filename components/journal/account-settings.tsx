"use client";

import {
  type FormEvent,
  type ReactNode,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useMounted } from "@/lib/use-mounted";
import {
  Check,
  Loader2,
  Lock,
  Mail,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "./app-shell";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface AccountSettingsProps {
  displayName: string;
  email: string;
  isDemoAccount?: boolean;
}

interface FormFeedback {
  type: "success" | "error";
  message: string;
}

interface SettingsSectionProps {
  id: string;
  index: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}

const sectionLinks = [
  { id: "profile", index: "01", label: "Профіль" },
  { id: "email", index: "02", label: "Email" },
  { id: "security", index: "03", label: "Безпека" },
  { id: "appearance", index: "04", label: "Вигляд" },
];

const themeOptions = [
  {
    value: "light",
    label: "Світла",
    description: "Папір і темне чорнило.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Темна",
    description: "Матове вугілля й світле чорнило.",
    icon: Moon,
  },
  {
    value: "system",
    label: "Системна",
    description: "Як у налаштуваннях пристрою.",
    icon: Monitor,
  },
] as const;

function SettingsSection({
  id,
  index,
  title,
  description,
  icon: Icon,
  children,
}: SettingsSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="paper-panel scroll-mt-24 p-5 sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-secondary text-primary">
          <Icon aria-hidden="true" className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="mono-kicker text-muted-foreground">{index}</p>
          <h2
            id={`${id}-heading`}
            className="mt-0.5 text-[19px] font-semibold tracking-[-0.018em] text-foreground"
          >
            {title}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function AccountSettings({
  displayName,
  email,
  isDemoAccount = false,
}: AccountSettingsProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const [name, setName] = useState(displayName);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileFeedback, setProfileFeedback] = useState<FormFeedback | null>(
    null,
  );
  const [emailFeedback, setEmailFeedback] = useState<FormFeedback | null>(
    null,
  );
  const [passwordFeedback, setPasswordFeedback] = useState<FormFeedback | null>(
    null,
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileFeedback(null);
    setSavingProfile(true);
    const updatedName = name.trim();

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      data: { display_name: updatedName },
    });

    setSavingProfile(false);
    if (!error) {
      setName(updatedName);
      router.refresh();
    }
    setProfileFeedback(
      error
        ? { type: "error", message: error.message }
        : { type: "success", message: "Ім’я профілю збережено." },
    );
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailFeedback(null);

    if (newEmail.trim().toLowerCase() === email.toLowerCase()) {
      setEmailFeedback({
        type: "error",
        message: "Це вже адреса email вашого акаунта.",
      });
      return;
    }

    setSavingEmail(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      email: newEmail.trim(),
    });
    setSavingEmail(false);

    setEmailFeedback(
      error
        ? { type: "error", message: error.message }
        : {
            type: "success",
            message:
              "Перевірте пошту: Supabase надішле лист для підтвердження зміни адреси.",
          },
    );
    if (!error) setNewEmail("");
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordFeedback(null);

    if (password.length < 6) {
      setPasswordFeedback({
        type: "error",
        message: "Пароль має містити щонайменше 6 символів.",
      });
      return;
    }
    if (password !== confirmPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Паролі не співпадають.",
      });
      return;
    }

    setSavingPassword(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setSavingPassword(false);

    setPasswordFeedback(
      error
        ? { type: "error", message: error.message }
        : { type: "success", message: "Пароль успішно змінено." },
    );
    if (!error) {
      setPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <AppShell displayName={displayName}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mono-kicker text-muted-foreground">Ваш акаунт</p>
          <h1 className="mt-2.5 text-[30px] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-[37px]">
            Налаштування
          </h1>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            Керуйте профілем, входом і виглядом журналу — в одному місці.
          </p>
        </div>
        <p className="hidden shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-3.5 py-2.5 text-[12.5px] font-medium text-muted-foreground sm:flex">
          <Lock aria-hidden="true" className="size-3.5" />
          Дані лише для вас
        </p>
      </header>

      <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-[170px_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0 lg:sticky lg:top-8">
          <nav aria-label="Розділи налаштувань" className="min-w-0">
            <p className="mono-kicker mb-2.5 hidden px-3 text-muted-foreground lg:block">
              Розділи
            </p>
            <div className="no-scrollbar flex w-full min-w-0 gap-1 overflow-x-auto rounded-[12px] border border-border bg-card p-1.5 lg:flex-col lg:gap-0.5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
              {sectionLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[9px] px-3 text-[13.5px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:rounded-[10px]"
                >
                  <span className="font-mono text-[9.5px] font-medium tracking-[0.08em] text-muted-foreground/70 transition-colors group-hover:text-primary">
                    {link.index}
                  </span>
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        </div>

        <div className="min-w-0 space-y-5">
          <SettingsSection
            id="profile"
            index="01"
            title="Профіль"
            description="Ім’я відображається в навігації та налаштуваннях вашого акаунта."
            icon={UserRound}
          >
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="display-name">Ім’я</Label>
                <Input
                  id="display-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={80}
                  autoComplete="name"
                  placeholder="Як до вас звертатися"
                />
                <p className="text-[12px] leading-relaxed text-muted-foreground">
                  До 80 символів. Це ім’я бачите лише ви.
                </p>
              </div>
              {profileFeedback && (
                <FormMessage type={profileFeedback.type}>
                  {profileFeedback.message}
                </FormMessage>
              )}
              <Button
                type="submit"
                disabled={savingProfile}
                className="w-full sm:w-auto"
              >
                {savingProfile && (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                )}
                {savingProfile ? "Збереження…" : "Зберегти профіль"}
              </Button>
            </form>
          </SettingsSection>

          <SettingsSection
            id="email"
            index="02"
            title="Email"
            description="Поточна адреса для входу. Після зміни підтвердьте нову адресу з листа."
            icon={Mail}
          >
            {isDemoAccount ? (
              <FormMessage type="info">
                Це спільний демо-акаунт ({email}). Змінювати email не можна, щоб
                демо-вхід працював для всіх відвідувачів.
              </FormMessage>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] border border-border bg-background/50 px-3.5 py-3">
                  <span className="mono-kicker text-muted-foreground">
                    Поточна адреса
                  </span>
                  <span className="min-w-0 truncate text-[13.5px] font-medium text-foreground">
                    {email || "Не вказано"}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-email">Нова адреса email</Label>
                  <Input
                    id="new-email"
                    type="email"
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    autoComplete="email"
                    placeholder="nova@poshta.ua"
                    required
                  />
                  <p className="text-[12px] leading-relaxed text-muted-foreground">
                    Supabase надішле лист для підтвердження зміни.
                  </p>
                </div>
                {emailFeedback && (
                  <FormMessage type={emailFeedback.type}>
                    {emailFeedback.message}
                  </FormMessage>
                )}
                <Button
                  type="submit"
                  disabled={savingEmail}
                  className="w-full sm:w-auto"
                >
                  {savingEmail && (
                    <Loader2
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  )}
                  {savingEmail ? "Збереження…" : "Змінити email"}
                </Button>
              </form>
            )}
          </SettingsSection>

          <SettingsSection
            id="security"
            index="03"
            title="Безпека"
            description="Використовуйте пароль, який не застосовуєте на інших сайтах."
            icon={ShieldCheck}
          >
            {isDemoAccount ? (
              <FormMessage type="info">
                Це спільний демо-акаунт. Пароль змінено не можна, щоб демо-вхід
                працював для всіх відвідувачів.
              </FormMessage>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="new-password">Новий пароль</Label>
                  <PasswordInput
                    id="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Мінімум 6 символів"
                    minLength={6}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirm-new-password">
                    Повторіть новий пароль
                  </Label>
                  <PasswordInput
                    id="confirm-new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Повторіть пароль"
                    minLength={6}
                    required
                  />
                  <p className="text-[12px] leading-relaxed text-muted-foreground">
                    Щонайменше 6 символів.
                  </p>
                </div>
                {passwordFeedback && (
                  <FormMessage type={passwordFeedback.type}>
                    {passwordFeedback.message}
                  </FormMessage>
                )}
                <Button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full sm:w-auto"
                >
                  {savingPassword && (
                    <Loader2
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  )}
                  {savingPassword ? "Збереження…" : "Змінити пароль"}
                </Button>
              </form>
            )}
          </SettingsSection>

          <SettingsSection
            id="appearance"
            index="04"
            title="Вигляд"
            description="Оберіть тему оформлення журналу. Зміна застосовується одразу."
            icon={Palette}
          >
            <fieldset className="min-w-0">
              <legend className="sr-only">Тема оформлення</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const active = mounted && theme === option.value;

                  return (
                    <label
                      key={option.value}
                      className={cn(
                        "relative flex min-h-[112px] cursor-pointer flex-col rounded-[12px] border p-4 transition-[border-color,background-color,box-shadow] duration-150 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card",
                        active
                          ? "border-primary bg-primary/[0.07] shadow-[inset_0_0_0_1px_var(--primary)]"
                          : "border-border bg-background/40 hover:border-primary/40 hover:bg-accent/50",
                      )}
                    >
                      <input
                        type="radio"
                        name="appearance-theme"
                        value={option.value}
                        checked={active}
                        onChange={() => setTheme(option.value)}
                        className="sr-only"
                      />
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "flex size-9 items-center justify-center rounded-[10px] transition-colors",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-muted-foreground",
                          )}
                        >
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 items-center justify-center rounded-full border transition-colors",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-transparent",
                          )}
                        >
                          <Check className="size-3" />
                        </span>
                      </span>
                      <span className="mt-3 block text-[14px] font-semibold text-foreground">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-[12px] leading-relaxed text-muted-foreground">
                        {option.description}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </SettingsSection>
        </div>
      </div>
    </AppShell>
  );
}
