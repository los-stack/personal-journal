import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed
      .slice(separator + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "");

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(rootDir, ".env.local"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL;
const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local first.",
  );
  process.exit(1);
}

if (!demoEmail || !demoPassword) {
  console.error(
    "Set NEXT_PUBLIC_DEMO_EMAIL and NEXT_PUBLIC_DEMO_PASSWORD in .env.local first.",
  );
  process.exit(1);
}

const DISPLAY_NAME = "Олена Ковальчук";

function timestampDaysAgo(daysAgo, hour, minute) {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysAgo,
    hour,
    minute,
    0,
    0,
  ).toISOString();
}

const entries = [
  {
    title: "Тихий ранок перед святами",
    content:
      "Прокинулася до будильника. На кухні ще сутінки, і лише чайник тихо шумить. Вирішила не поспішати й записати три справи на день.\n\nПерше — закінчити пакування подарунків. Друге — подзвонити батькам і домовитися про вечерю. Третє — залишити собі годину без телефону й просто почитати.",
    mood: "calm",
    tags: ["ранок", "плани", "дім"],
    is_pinned: true,
    daysAgo: 0,
    hour: 8,
    minute: 42,
  },
  {
    title: "Вечір із теплим світлом",
    content:
      "Запалила свічку й дістала улюблену чашку. Нарешті встигла спокійно приготувати чай і нікуди не поспішати.\n\nСьогодні хочу просто побути вдома: переглянути старі фотографії, згадати рік, що минає, і подякувати собі за всі маленькі кроки.",
    mood: "happy",
    tags: ["затишок", "вечір", "родина"],
    is_pinned: true,
    daysAgo: 3,
    hour: 19,
    minute: 30,
  },
  {
    title: "Подарунки й довга розмова",
    content:
      "Загорнула всі подарунки в крафтовий папір і перевʼязала їх мотузкою. Вийшло просто й дуже тепло.\n\nПотім годину говорила з мамою. Обговорили святкове меню, згадали бабусю і вирішили, що цього року обійдемося без зайвого пафосу — головне, щоб усі були поруч.",
    mood: "happy",
    tags: ["свята", "родина"],
    is_pinned: false,
    daysAgo: 0,
    hour: 21,
    minute: 10,
  },
  {
    title: "Перший справжній сніг",
    content:
      "Прокинулася, а за вікном усе біле. Сніжинки падали повільно й рівно, наче хтось вимкнув звук у місті.\n\nОдягнула теплу куртку й пішла гуляти без навушників. Скрип снігу під черевиками — найкращий саундтрек останніх днів.",
    mood: "excited",
    tags: ["зима", "прогулянка"],
    is_pinned: false,
    daysAgo: 1,
    hour: 17,
    minute: 20,
  },
  {
    title: "Список справ на тиждень",
    content:
      "Розписала тиждень без героїзму: три великі справи, кілька дрібниць і обовʼязкові паузи між ними.\n\nНамагаюся не заповнювати кожну вільну хвилину. Іноді найкорисніше, що можна зробити, — залишити місце для несподіваного.",
    mood: "neutral",
    tags: ["плани", "робота"],
    is_pinned: false,
    daysAgo: 2,
    hour: 9,
    minute: 15,
  },
  {
    title: null,
    content:
      "Увечері читала нову книгу. Лише двадцять сторінок, але цього достатньо, щоб день відчувся повним.\n\nВідклала телефон на інший край кімнати — і помітила, як одразу стало тихіше.",
    mood: "calm",
    tags: ["книги", "вечір"],
    is_pinned: false,
    daysAgo: 2,
    hour: 22,
    minute: 5,
  },
  {
    title: "Тривожний ранок",
    content:
      "Прокинулася з відчуттям, що щось не встигаю. Думки одразу побігли вперед, хоча для цього не було жодної справжньої причини.\n\nЗробила кілька повільних вдихів і записала все, що турбує. На папері тривоги завжди виглядають трохи меншими й більш зрозумілими.",
    mood: "anxious",
    tags: ["рефлексія", "спокій"],
    is_pinned: false,
    daysAgo: 3,
    hour: 7,
    minute: 50,
  },
  {
    title: "Обід із подругою",
    content:
      "Зустрілися в маленькій кавʼярні біля площі. Замовили каву й сирники, пробули там майже дві години.\n\nГоворили про роботу, подорожі й плани на наступний рік. Повернулася додому з відчуттям, що стала на крок ближчою до себе.",
    mood: "happy",
    tags: ["друзі", "кава"],
    is_pinned: false,
    daysAgo: 4,
    hour: 13,
    minute: 30,
  },
  {
    title: "Недільна прогулянка",
    content:
      "Пройшла парком повільним колом. Дерева стояли в легкому інеї, а повітря було чистим і холодним.\n\nЗробила кілька знімків, хоча знала, що жоден не передасть цього відчуття повністю. Іноді достатньо просто запамʼятати.",
    mood: "calm",
    tags: ["прогулянка", "зима"],
    is_pinned: false,
    daysAgo: 5,
    hour: 11,
    minute: 0,
  },
  {
    title: "Спогад про літо",
    content:
      "Раптом згадала вечір на березі річки, теплий вітер і розмови до пізна. Трохи засумувала за світлом і легкістю тих днів.\n\nМабуть, це нормально — сумувати за тим, що було добре, і водночас радіти тому, що воно взагалі було.",
    mood: "sad",
    tags: ["спогади", "рефлексія"],
    is_pinned: false,
    daysAgo: 6,
    hour: 20,
    minute: 40,
  },
  {
    title: "Ідея для нового проєкту",
    content:
      "Під час кави в голові склалася ідея невеликого проєкту: щоденник із настроями, тегами й календарем, але без зайвого шуму.\n\nЗаписала основні думки, щоб не загубити. Завтра перевірю, чи горить ця ідея так само яскраво.",
    mood: "excited",
    tags: ["робота", "ідеї"],
    is_pinned: false,
    daysAgo: 7,
    hour: 18,
    minute: 15,
  },
  {
    title: null,
    content:
      "Склала список покупок і приготувала щось просте на вечерю. Без подвигів, але рівно й спокійно.\n\nІнколи саме така звичайна рутина тримає все на місці.",
    mood: "neutral",
    tags: ["побут"],
    is_pinned: false,
    daysAgo: 9,
    hour: 10,
    minute: 30,
  },
  {
    title: "Початок тижня",
    content:
      "Прокинулася раніше й записала три наміри на тиждень: більше води, менше поспіху, більше теплих слів.\n\nНе хочу ставити собі завищену планку. Краще маленькі дії, які справді можу повторити.",
    mood: "calm",
    tags: ["плани", "ранок"],
    is_pinned: false,
    daysAgo: 11,
    hour: 8,
    minute: 0,
  },
  {
    title: "Перший сніг",
    content:
      "Сніг почався ввечері, коли я поверталася додому. Ліхтарі відбивалися в мокрому асфальті, а місто на мить здалося зовсім іншим.\n\nВдома заварила чай і довго дивилася у вікно. Хочу запамʼятати цю тишу.",
    mood: "happy",
    tags: ["зима", "дім"],
    is_pinned: false,
    daysAgo: 13,
    hour: 21,
    minute: 25,
  },
];

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const { data: signInData, error: signInError } =
  await supabase.auth.signInWithPassword({
    email: demoEmail,
    password: demoPassword,
  });

let session = signInData?.session ?? null;

if (session) {
  console.log("signed in as existing demo user:", session.user.id);
} else {
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: demoEmail,
    password: demoPassword,
    options: { data: { display_name: DISPLAY_NAME } },
  });

  session = signUpData?.session ?? null;

  if (session) {
    console.log("demo user created:", session.user.id);
  } else {
    console.error(
      "Unable to sign in as the demo user:",
      signUpError?.message ?? signInError?.message ?? "no session returned",
    );
    console.error(
      "Check NEXT_PUBLIC_DEMO_EMAIL and NEXT_PUBLIC_DEMO_PASSWORD, or create the user in Supabase Auth first.",
    );
    process.exit(1);
  }
}

const userId = session.user.id;

const { error: profileError } = await supabase.auth.updateUser({
  data: { display_name: DISPLAY_NAME },
});
if (profileError) {
  console.warn("Could not update demo display name:", profileError.message);
}

const { data: existingImages, error: imagesError } = await supabase
  .from("journal_entry_images")
  .select("storage_path")
  .eq("user_id", userId);

if (imagesError) {
  console.error("Failed to load demo image metadata:", imagesError.message);
  process.exit(1);
}

if (existingImages?.length) {
  const { error: storageError } = await supabase.storage
    .from("journal-entry-images")
    .remove(existingImages.map((image) => image.storage_path));

  if (storageError) {
    console.warn("Could not remove some demo images:", storageError.message);
  } else {
    console.log(`removed ${existingImages.length} demo image file(s)`);
  }
}

const { data: existingEntries, error: existingError } = await supabase
  .from("journal_entries")
  .select("id")
  .eq("user_id", userId);

if (existingError) {
  console.error("Failed to load demo entries:", existingError.message);
  process.exit(1);
}

if (existingEntries?.length) {
  console.log(
    `found ${existingEntries.length} existing demo entries; replacing them`,
  );

  const { error: deleteError } = await supabase
    .from("journal_entries")
    .delete()
    .eq("user_id", userId);

  if (deleteError) {
    console.error("Failed to delete existing demo entries:", deleteError.message);
    process.exit(1);
  }
}

const rows = entries.map((entry) => {
  const createdAt = timestampDaysAgo(entry.daysAgo, entry.hour, entry.minute);

  return {
    user_id: userId,
    title: entry.title,
    content: entry.content,
    mood: entry.mood,
    tags: entry.tags,
    is_pinned: entry.is_pinned,
    created_at: createdAt,
    updated_at: createdAt,
  };
});

const { data: inserted, error: insertError } = await supabase
  .from("journal_entries")
  .insert(rows)
  .select("id, mood, is_pinned");

if (insertError || !inserted) {
  console.error(
    "Failed to seed demo entries:",
    insertError?.message ?? "unknown error",
  );
  process.exit(1);
}

const moodCounts = inserted.reduce((counts, entry) => {
  const key = entry.mood ?? "none";
  counts[key] = (counts[key] ?? 0) + 1;
  return counts;
}, {});

console.log(`seeded ${inserted.length} demo entries for ${demoEmail}`);
console.log("pinned:", inserted.filter((entry) => entry.is_pinned).length);
console.log("moods:", moodCounts);
