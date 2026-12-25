# Personal Journal

Мінімалістичний веб-додаток для щоденних текстових нотаток і фіксації думок з фокусом на швидкість запису, простоту та приватність.

**Демо:** [personal-journal-nine-psi.vercel.app](https://personal-journal-nine-psi.vercel.app) — на сторінці входу є кнопка «Увійти в демо».

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Database-green?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?style=flat-square&logo=tailwindcss)

## Можливості

- **Швидкий запис** — миттєве створення нотаток без зайвих кроків
- **Вибір настрою** — фіксуйте емоційний стан для кожного запису
- **Теги й закріплення** — впорядковуйте записи та швидко знаходьте важливі
- **Фото до записів** — додавайте до трьох приватних JPG, PNG або WebP; оригінали до 20 МБ оптимізуються до 1600 px і 4 МБ перед завантаженням
- **Групування за датами** — автоматична організація записів
- **Календар записів** — переглядайте активність і записи за днями
- **Пошук і фільтри** — знаходьте записи за текстом, настроєм, тегом і датою
- **Експорт у Markdown і PDF** — зберігайте записи з фільтрів; PDF містить фото, Markdown вказує кількість вкладень
- **Темна/світла тема** — адаптується до системних налаштувань
- **Приватність** — Row Level Security забезпечує доступ лише до власних записів
- **Профіль** — персональне ім’я в навігації, керування email і паролем
- **Адаптивний дизайн** — працює на будь-якому пристрої

## Технології

| Категорія      | Технологія                |
| -------------- | ------------------------- |
| Framework      | Next.js 16 (App Router)   |
| Мова           | TypeScript                |
| База даних     | Supabase (PostgreSQL)     |
| Автентифікація | Supabase Auth             |
| Стилізація     | Tailwind CSS 4, shadcn/ui |
| Валідація      | Zod                       |

## Встановлення

### Передумови

- Node.js 20+
- npm
- Обліковий запис [Supabase](https://supabase.com)

### Крок 1: Клонування репозиторію

```bash
git clone https://github.com/los-stack/personal-journal.git
cd personal-journal
```

### Крок 2: Встановлення залежностей

```bash
npm install
```

### Крок 3: Налаштування змінних середовища

Створіть файл `.env.local` у корені проекту (приклад — у `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
# Необовʼязково: публічна адреса для Open Graph і Twitter (на Vercel визначається автоматично)
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
# Необовʼязково: демо-акаунт для кнопки швидкого входу
NEXT_PUBLIC_DEMO_EMAIL=demo@example.com
NEXT_PUBLIC_DEMO_PASSWORD=your-demo-password
```

> Ці значення можна знайти у вашому Supabase проекті: **Settings → API**

### Крок 4: Налаштування бази даних

У Supabase Dashboard відкрийте **SQL Editor** і виконайте SQL-файли з
`supabase/migrations` у порядку назв:

1. `20261123121500_create_journal_entries.sql` створює таблицю записів і RLS-політики.
2. `20261123235500_add_entry_tags_and_pinning.sql` додає теги та закріплення.
3. `20261124190000_add_journal_entry_images.sql` створює приватне сховище фото та політики доступу.

Для вже налаштованого проєкту виконайте лише міграції, яких ще немає в базі.

### Крок 5: Налаштування посилань авторизації

У Supabase Dashboard відкрийте **Authentication → URL Configuration** і додайте
`http://localhost:3000/**` до **Redirect URLs**. Для production окремо додайте
URL вашого сайту.

### Крок 6: Запуск

```bash
npm run dev
```

Відкрийте [http://localhost:3000](http://localhost:3000)

### Демо-акаунт

Якщо задано `NEXT_PUBLIC_DEMO_EMAIL` і `NEXT_PUBLIC_DEMO_PASSWORD`, на сторінці
входу зʼявляється кнопка «Увійти в демо». Щоб створити демо-користувача (якщо
його ще немає) і наповнити журнал прикладами записів, виконайте:

```bash
npm run seed:demo
```

Команда також очищає попередні записи демо-акаунта, тож її можна запускати
повторно, щоб скинути спільне демо до початкового стану. Демо-акаунт спільний:
зміни в ньому бачать інші відвідувачі, а email і пароль у налаштуваннях
заблоковані.

## Структура проекту

```
├── app/
│   ├── auth/
│   │   ├── callback/
│   │   ├── error/
│   │   ├── forgot-password/
│   │   ├── login/
│   │   ├── sign-up/
│   │   ├── sign-up-success/
│   │   └── update-password/
│   ├── insights/
│   ├── settings/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── journal/
│   │   ├── account-settings.tsx
│   │   ├── entry-editor.tsx
│   │   ├── entry-card.tsx
│   │   ├── entry-list.tsx
│   │   └── journal-page.tsx
│   └── ui/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── actions.ts
│   ├── types.ts
│   └── utils.ts
├── scripts/
│   └── seed-demo.mjs
├── supabase/
│   └── migrations/
│       └── 20261123121500_create_journal_entries.sql
└── proxy.ts
```
