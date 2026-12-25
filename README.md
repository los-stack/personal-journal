# Personal Journal

Тихий особистий щоденник українською: записи з настроєм, тегами й фото, календар активності, огляд статистики та експорт. Мінімалістичний інтерфейс **Ink Index**, приватність на рівні бази даних і жодного зайвого шуму.

**Демо:** [personal-journal-nine-psi.vercel.app](https://personal-journal-nine-psi.vercel.app) — на сторінці входу доступна кнопка **«Увійти в демо»**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20RLS-3ecf8e?style=flat-square&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square&logo=tailwindcss)
![Tests](https://img.shields.io/badge/tests-Vitest%20%2B%20Playwright-6e9f18?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-2f7d32?style=flat-square)

## Скриншоти

| Журнал — світла тема | Журнал — темна тема |
| --- | --- |
| ![Журнал у світлій темі](docs/screenshots/journal-light.png) | ![Журнал у темній темі](docs/screenshots/journal-dark.png) |

| Мобільний журнал | Огляд активності |
| --- | --- |
| ![Журнал на мобільному](docs/screenshots/journal-mobile.png) | ![Огляд настроїв і активності](docs/screenshots/insights.png) |

## Можливості

- **Швидкий запис** — створення нотатки без зайвих кроків; заголовок необовʼязковий.
- **Настрій** — шість станів із власною палітрою та текстовим підписом (не лише колір).
- **Теги й закріплення** — до пʼяти тегів на запис, закріплені записи завжди зверху.
- **Фото до записів** — до трьох приватних JPG, PNG або WebP; оригінали до 20 МБ оптимізуються в браузері до 1600 px і WebP перед завантаженням.
- **Пошук і фільтри** — за текстом, настроєм, тегом і діапазоном дат.
- **Групування за датами** — стрічка з групами днів і лічильниками.
- **Календар** — активність за днями, перехід до записів конкретної дати.
- **Огляд** — кількість записів за місяць, розподіл настроїв, топ-настрій, графік активності за 7 днів.
- **Експорт** — Markdown і друк/PDF із фото; експортуються записи з урахуванням активних фільтрів.
- **Теми** — світла, темна або системна; окремі `theme-color` для браузерів.
- **Профіль** — відображуване імʼя, зміна email і пароля, вихід.
- **Приватність** — Row Level Security для записів, фото та файлів у приватному сховищі.
- **Демо-вхід** — один клік на сторінці входу, якщо задані демо-змінні середовища.
- **Метадані для шерингу** — Open Graph і Twitter Card із власним превʼю `public/og-image.png` (1200×630).

## Стек

| Категорія | Технологія |
| --- | --- |
| Framework | Next.js 16.5 (App Router, `proxy.ts`), React 19 |
| Мова | TypeScript 5 |
| База даних, Auth, Storage | Supabase (PostgreSQL + RLS, Supabase Auth, приватний bucket) |
| Стилізація | Tailwind CSS 4, Radix UI / shadcn/ui, `next-themes` |
| Дані й валідація | SWR 2, server actions, Zod 4 |
| Іконки й дати | `lucide-react`, `date-fns`, `react-day-picker` |
| Тести | Vitest 5 (unit), Playwright (e2e smoke з локальним mock-Supabase) |
| Шрифти | Onest, Literata, JetBrains Mono через `next/font/google` (кирилиця) |

## Швидкий старт

### Передумови

- Node.js 20.9+ (рекомендовано 24.x — як у `.nvmrc`, CI та Vercel)
- npm
- Проєкт [Supabase](https://supabase.com)

### 1. Клонування й залежності

```bash
git clone https://github.com/los-stack/personal-journal.git
cd personal-journal
npm install
```

### 2. Змінні середовища

Створіть `.env.local` у корені проєкту (шаблон — `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Необов'язково: публічна адреса для Open Graph і Twitter
NEXT_PUBLIC_SITE_URL=

# Необов'язково: демо-акаунт для кнопки швидкого входу
NEXT_PUBLIC_DEMO_EMAIL=
NEXT_PUBLIC_DEMO_PASSWORD=
```

| Змінна | Обовʼязкова | Призначення |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | так | URL проєкту Supabase (Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | так | Публічний anon-ключ; використовується разом із RLS |
| `NEXT_PUBLIC_SITE_URL` | ні | `metadataBase` для Open Graph і Twitter. Якщо не задано, береться `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`, далі `http://localhost:3000` |
| `NEXT_PUBLIC_DEMO_EMAIL` | ні | Email демо-акаунта; разом із паролем вмикає кнопку «Увійти в демо» |
| `NEXT_PUBLIC_DEMO_PASSWORD` | ні | Пароль демо-акаунта |

### 3. Схема бази даних

У Supabase Dashboard відкрийте **SQL Editor** і виконайте міграції з `supabase/migrations` у порядку дат:

1. `20261123121500_create_journal_entries.sql` — таблиця `journal_entries`, індекс, RLS-політики для власних записів.
2. `20261123235500_add_entry_tags_and_pinning.sql` — колонки `tags` і `is_pinned`, обмеження на теги, індекс для закріплених записів.
3. `20261124190000_add_journal_entry_images.sql` — приватний bucket `journal-entry-images`, таблиця `journal_entry_images`, RLS для таблиці й `storage.objects`, тригер ліміту до 3 фото на запис.

Для вже налаштованого проєкту виконуйте лише міграції, яких ще немає в базі. Усі три міграції безпечно повторювати (`if not exists`, `drop policy if exists` тощо).

### 4. URL авторизації в Supabase

Відкрийте **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` для локальної розробки або production-домен.
- **Redirect URLs:** додайте `http://localhost:3000/**` і, для production, `https://<ваш-домен>/**`.

Це потрібно для підтвердження email, відновлення пароля та `/auth/callback`.

### 5. Запуск

```bash
npm run dev
```

Відкрийте [http://localhost:3000](http://localhost:3000).

### Демо-акаунт

Якщо задані `NEXT_PUBLIC_DEMO_EMAIL` і `NEXT_PUBLIC_DEMO_PASSWORD`, на сторінці входу зʼявляється картка «Демо-доступ» із кнопкою **«Увійти в демо»**. Щоб створити демо-користувача (якщо його ще немає) і наповнити журнал прикладами записів:

```bash
npm run seed:demo
```

Скрипт використовує ті самі публічні email/пароль і anon-ключ, що й застосунок, і працює під RLS. Він очищає попередні записи й фото демо-акаунта та створює 14 записів, тож команду можна запускати повторно для скидання спільного демо. Демо-акаунт спільний і змінюваний: зміни бачать інші відвідувачі, а форма зміни email і пароля в налаштуваннях для нього прихована.

## Архітектура

### Маршрути

| Маршрут | Призначення |
| --- | --- |
| `/` | Журнал: стрічка, фільтри, створення й редагування, експорт |
| `/calendar` | Календар активності та записи вибраного дня |
| `/insights` | Огляд: місячна кількість, настрої, 7-денний графік |
| `/settings` | Профіль, зміна email/пароля, вихід |
| `/auth/login`, `/auth/sign-up`, `/auth/sign-up-success` | Вхід, реєстрація, підтвердження email |
| `/auth/forgot-password`, `/auth/update-password`, `/auth/callback`, `/auth/error` | Відновлення пароля й OAuth/email-колбек |

Усі сторінки журналу захищені: server components перевіряють `supabase.auth.getUser()` і перенаправляють на `/auth/login`; `proxy.ts` (аналог middleware у Next.js 16) разом із `lib/supabase/middleware.ts` оновлює сесію Supabase на кожному запиті, захищає приватні маршрути та повертає авторизованих користувачів зі сторінок входу на `/`.

### Читання й запис даних

- **Читання:** клієнтські компоненти завантажують записи через SWR із серверної дії `getEntries` із ключами `"entries"` (журнал і календар) та `"entries-insights"` (огляд, без фото). `getEntries` повертає записи, відсортовані за закріпленням і датою, а також фото з підписаними URL.
- **Запис:** усі зміни проходять через server actions у `lib/actions.ts`: `createEntry`, `updateEntry`, `setEntryPinned`, `deleteEntry`, `addEntryImage`, `deleteEntryImage`. Кожна дія перевіряє авторизацію, валідує дані через `lib/validation/entry.ts` (Zod), виконує операцію під RLS і викликає `revalidateTag("entries", "max")`; клієнт оновлює SWR-кеш через `mutate`.
- **Валідація запису:** заголовок до 120 символів (порожній стає `null`), текст 1–10 000 символів, настрій із фіксованого списку або `null`, до 5 унікальних тегів до 24 символів (літери, цифри, пробіл, дефіс, `_`). Ті самі межі продубльовано обмеженнями БД.
- **Авторизація:** `proxy.ts` + `lib/supabase/middleware.ts` оновлюють сесію; `/auth/callback` обмінює код на сесію й підтримує перехід на `/auth/update-password`; форми входу, реєстрації та відновлення пароля використовують browser-клієнт Supabase.
- **Огляд:** чисті розрахунки (`getActivityDays`, `getActivitySummary`, `getMonthlyEntryCount`, `getMoodCounts`, `getMoodSummary`, `getTopMood`) винесено в `lib/insights.ts`, щоб їх можна було тестувати без рендера UI. Компонент `insights-dashboard.tsx` використовує ці функції без зміни поведінки.
- **Експорт:** `lib/exports/markdown.ts` формує Markdown (фото згадуються кількістю, без вбудовування), `lib/exports/print.ts` — HTML для друку/PDF із фото. Обидва отримують уже відфільтрований список записів.

### Структура проєкту

```text
personal-journal/
├── app/
│   ├── auth/                  # login, sign-up, callback, forgot/update-password, error
│   ├── calendar/              # /calendar
│   ├── insights/              # /insights
│   ├── settings/              # /settings
│   ├── globals.css            # токени, утиліти й анімації Ink Index
│   ├── layout.tsx             # шрифти, теми, metadata / Open Graph
│   └── page.tsx               # / — журнал
├── components/
│   ├── journal/
│   │   ├── account-settings.tsx
│   │   ├── app-shell.tsx      # rail-навігація, мобільна навігація, skip-link
│   │   ├── brand-mark.tsx
│   │   ├── calendar-view.tsx
│   │   ├── entry-card.tsx     # картка, редагування, фото, оптимізація зображень
│   │   ├── entry-editor.tsx   # створення запису
│   │   ├── entry-list.tsx
│   │   ├── insights-dashboard.tsx
│   │   ├── journal-page.tsx   # стрічка, фільтри, експорт
│   │   ├── moods.ts           # єдиний реєстр настроїв і форматування дат
│   │   ├── tag-input.tsx
│   │   └── theme-toggle.tsx
│   ├── theme-provider.tsx
│   └── ui/                    # shadcn/ui компоненти (Radix)
├── lib/
│   ├── exports/
│   │   ├── markdown.ts
│   │   ├── markdown.test.ts
│   │   └── print.ts
│   ├── supabase/
│   │   ├── client.ts          # browser-клієнт
│   │   ├── server.ts          # server-клієнт на cookies
│   │   └── middleware.ts      # оновлення сесії, захист маршрутів
│   ├── validation/
│   │   ├── entry.ts
│   │   └── entry.test.ts
│   ├── actions.ts             # server actions: CRUD, фото, signed URLs
│   ├── insights.ts
│   ├── insights.test.ts
│   ├── profile.ts
│   ├── types.ts
│   └── utils.ts
├── scripts/
│   └── seed-demo.mjs          # створення/скидання демо-акаунта
├── supabase/
│   └── migrations/
│       ├── 20261123121500_create_journal_entries.sql
│       ├── 20261123235500_add_entry_tags_and_pinning.sql
│       └── 20261124190000_add_journal_entry_images.sql
├── tests/
│   ├── e2e/journal-smoke.spec.ts
│   └── support/mock-supabase.mjs
├── docs/screenshots/
├── public/og-image.png
├── .github/
│   ├── dependabot.yml
│   └── workflows/ci.yml
├── .nvmrc                     # Node 24 для локальної розробки, CI і Vercel
├── LICENSE                    # MIT
├── proxy.ts                   # точка входу оновлення сесії (Next.js 16)
├── playwright.config.ts
├── vitest.config.mts
└── next.config.mjs
```

## Безпека та RLS

- **Ізоляція користувачів:** `journal_entries` і `journal_entry_images` мають увімкнений Row Level Security. Політики `select`, `insert`, `update`, `delete` дозволяють дії лише для `auth.uid() = user_id` (для записів — `(select auth.uid()) = user_id`). `grant` надано лише ролі `authenticated`.
- **Фото в БД:** `journal_entry_images` привʼязана до запису та користувача (`on delete cascade`). Вставка додатково перевіряє, що шлях починається з `<user_id>/<entry_id>/` і що запис належить користувачу.
- **Приватне сховище:** bucket `journal-entry-images` має `public = false`, ліміт файлу 4 МБ і дозволені MIME-типи `image/jpeg`, `image/png`, `image/webp`. Політики `storage.objects` для `select`/`insert` перевіряють `bucket_id`, `(storage.foldername(name))[1] = auth.uid()` і наявність власного запису за другим сегментом шляху; `delete` дозволено лише у власній папці користувача.
- **Ліміт кількості фото:** тригер `journal_entry_images_limit_before_insert` блокує вставку, якщо в запису вже 3 фото, і блокує додавання до чужого запису.
- **Перевірка на сервері:** `addEntryImage` повторно перевіряє UUID, формат шляху, належність запису, тип, розмір та кількість фото; при помилці завантажений файл видаляється. `deleteEntryImage` видаляє спочатку файл, потім запис у БД, і повідомляє, якщо стан потрібно оновити.
- **Підписані URL:** фото ніколи не мають публічних посилань. `getEntries` створює signed URL із часом життя 1 година через `createSignedUrls`; клієнт повторно отримує свіжі URL під час наступного завантаження списку.
- **Жодного `service_role`:** застосунок і `seed:demo` використовують лише публічний anon-ключ, тому всі операції проходять під RLS. Секретні ключі не потрібні ні локально, ні в CI.

## Фото: оптимізація і зберігання

1. Користувач вибирає або перетягує до 3 файлів (усього на запис — не більше 3).
2. Браузер перевіряє тип (JPG/PNG/WebP) і розмір оригіналу (до 20 МБ), декодує зображення через `createImageBitmap`, масштабує його до максимальної сторони **1600 px** (без збільшення малих зображень) і кодує в **WebP із якістю 0.82** через `canvas.toBlob`.
3. Якщо результат перевищує **4 МБ** або браузер не підтримує оптимізацію, завантаження зупиняється з повідомленням українською; оригінал не надсилається на сервер.
4. Оптимізований файл завантажується напряму в приватний bucket за шляхом `<user_id>/<entry_id>/<uuid>.<ext>` (`cacheControl: 3600`, `upsert: false`).
5. Server action `addEntryImage` перевіряє метадані вже завантаженого обʼєкта (`bucketId`, MIME, розмір), ліміт кількості та вставляє рядок у `journal_entry_images`; тригер БД страхує ліміт на рівні транзакції.
6. Для показу використовуються короткоживучі signed URL і звичайний `<img>`. У `next.config.mjs` свідомо ввімкнено `images.unoptimized: true`, бо Next.js Image не може оптимізувати приватні підписані URL, а розмір і формат уже підготовлені на клієнті.

## Доступність

- Семантичний лендмарк-каркас: skip-link на `#main-content`, `<nav aria-label="Основна навігація">` і мобільна навігація з `aria-current="page"` для активного розділу.
- Помітний фокус: глобальні стилі `:focus-visible` для посилань, кнопок і `summary`.
- Діалоги й sheet-панелі на Radix UI: фокус-пастка, повернення фокуса, `Escape` для закриття, заголовки з `aria-labelledby`.
- Форми: явні `<label>` (зокрема «Заголовок», «Текст запису»), інлайнові помилки з `role="alert"` і `aria-live`, повідомлення про стан із `role="status"`.
- Динамічні оновлення: статуси завантаження/помилок озвучуються через `role="status"` / `role="alert"`; графік активності має `role="img"` і розгорнутий текстовий опис українською (кількість записів за кожен день тижня), розподіл настроїв — `role="progressbar"` з підписами.
- Настрої передаються не лише кольором: емодзі, назва й текстові підписи; інтерфейс повністю українською (`<html lang="uk">`).
- Повага до `prefers-reduced-motion`: анімації вимикаються або скорочуються; тема за замовчуванням системна, з власними `theme-color` для світлої й темної схем.
- Адаптивність: мобільна навігація й перевірка відсутності горизонтального переповнення на вузьких екранах (390 px).

## Прийняті рішення

- **Українська-only:** усі тексти, підписи й повідомлення про помилки українською; шар i18n свідомо не додавався.
- **Ink Index:** спокійна редакційна естетика з Onest для інтерфейсу, Literata для текстів і JetBrains Mono для акцентів; кольори й відступи задані CSS-змінними в `app/globals.css`.
- **Читання через SWR, запис через server actions:** ключі SWR (`"entries"`, `"entries-insights"`) і контракти `lib/actions.ts` збережені; після мутацій клієнт викликає `mutate`, а сервер — `revalidateTag`.
- **Чисті розрахунки огляду:** логіка статистики винесена з `insights-dashboard.tsx` у `lib/insights.ts` без зміни візуальної поведінки, щоб покрити її unit-тестами.
- **Статичне OG-превʼю:** `public/og-image.png` (1200×630) замість динамічної генерації — передбачуваний вигляд у соцмережах і швидша збірка. `metadataBase` визначається як `NEXT_PUBLIC_SITE_URL` → Vercel production/Preview URL → `http://localhost:3000`.
- **Клієнтська оптимізація фото:** зменшення до 1600 px і WebP 0.82 до завантаження економить трафік і місце у сховищі; сервер лише перевіряє фактичні метадані обʼєкта та ліміти.
- **Спільний демо-акаунт:** демо навмисно публічний і змінюваний, скидається командою `npm run seed:demo`. Для нього приховані форми зміни email і пароля, щоб демо-вхід не зламався після відвідувача.
- **Ізольований e2e:** Playwright smoke-тест працює проти локального mock-Supabase (`tests/support/mock-supabase.mjs`) із детермінованими даними, а не проти production-проєкту, тому CI не потребує секретів і не змінює спільне демо.
- **Мінімум нових залежностей:** додано лише devDependencies `vitest` і `@playwright/test`; runtime-залежності не змінювалися.

## Тести й CI

### Скрипти

| Команда | Що робить |
| --- | --- |
| `npm run dev` | Локальний dev-сервер |
| `npm run build` | Production-збірка Next.js |
| `npm run start` | Запуск production-збірки |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit-тести Vitest |
| `npm run test:e2e` | Playwright smoke-тест із локальним mock-Supabase |
| `npm run seed:demo` | Створити/скинути демо-акаунт і 14 прикладів записів |

### Unit-тести (Vitest)

Покрито три ключові модулі (20 тестів):

- `lib/validation/entry.test.ts` — нормалізація полів і тегів, межі заголовка/тексту/тегів, невідомий настрій, дублікати тегів, парсинг `FormData`.
- `lib/exports/markdown.test.ts` — заголовок і метадані, відсутні необовʼязкові поля, кількість фото, порядок записів.
- `lib/insights.test.ts` — 7-денне вікно активності, підсумки й доступний опис графіка, місячний лічильник, розподіл настроїв і топ-настрій із детермінованим tie-break.

### E2E smoke-тест (Playwright)

```bash
npx playwright install chromium
npm run test:e2e
```

Сценарій `tests/e2e/journal-smoke.spec.ts`: вхід через «Увійти в демо» → створення запису → редагування запису в sheet-панелі → перехід у «Календар» і перевірка відредагованого запису. Перед кожним тестом стан mock-сервера скидається через `POST /__reset`.

- `playwright.config.ts` сам піднімає mock-Supabase (`127.0.0.1:54321`) і Next.js (`127.0.0.1:3000`); якщо потрібно перевикористати вже зібраний застосунок, задайте `E2E_SKIP_BUILD=1`.
- Портал можна змінити через `E2E_APP_PORT` і `E2E_MOCK_PORT`.
- `reuseExistingServer: false` гарантує, що тест не торкнеться випадкового запущеного сервера.

### GitHub Actions

Workflow `.github/workflows/ci.yml` запускається на `push` у `main` і на кожен pull request: `npm ci` → `lint` → `typecheck` → `npm test` → `build` → встановлення Chromium → Playwright smoke (`E2E_SKIP_BUILD=1`). Версія Node береться з `.nvmrc` (24), а workflow має лише `contents: read` дозволи. Збірка й тести використовують публічні тестові значення змінних і локальний mock-Supabase, тож реальні секрети в CI не потрібні. У разі падіння звіт Playwright зберігається артефактом на 7 днів.

Гілка `main` захищена: зміни проходять через pull request із зеленим обовʼязковим статусом **Lint, types, tests, build, e2e**, потрібна актуальна гілка й лінійна історія; force-push, видалення гілки та обхід правил адміністратором заблоковані. Залежності npm і версії GitHub Actions оновлюються щотижня через Dependabot (`.github/dependabot.yml`).

## Деплой

- **Production:** [personal-journal-nine-psi.vercel.app](https://personal-journal-nine-psi.vercel.app) — Vercel-проєкт `personal-journal` (Framework: Next.js, Node 24.x), підключений до репозиторію `los-stack/personal-journal`; кожен push у `main` автоматично деплоїть production.
- **Змінні середовища Vercel:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_DEMO_EMAIL`, `NEXT_PUBLIC_DEMO_PASSWORD` задані для Production, Preview і Development. `NEXT_PUBLIC_SITE_URL` необовʼязковий на Vercel — використовується автоматична production-адреса.
- **URL авторизації Supabase:** для production налаштовано Site URL `https://personal-journal-nine-psi.vercel.app` і Redirect URLs `https://personal-journal-nine-psi.vercel.app/**` та `http://localhost:3000/**` (Authentication → URL Configuration). Переконайтеся, що застосовані всі три міграції.
- **Перевірка метаданих:** після деплою `og:image` має вказувати на `https://personal-journal-nine-psi.vercel.app/og-image.png`.

## Ліцензія

Проєкт поширюється за ліцензією [MIT](LICENSE) © 2026 Los Roman.
