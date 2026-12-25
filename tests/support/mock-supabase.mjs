import http from "node:http";

const PORT = Number(process.env.MOCK_SUPABASE_PORT ?? 54321);
const DEMO_EMAIL = (
  process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "demo@personal-journal.app"
)
  .trim()
  .toLowerCase();
const DEMO_PASSWORD =
  process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "InkIndex2026!";
const USER_ID = "11111111-1111-4111-8111-111111111111";
const DISPLAY_NAME = "Олена Ковальчук";

function base64url(value) {
  return Buffer.from(JSON.stringify(value))
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

const nowSec = Math.floor(Date.now() / 1000);
const EXPIRES_AT = nowSec + 60 * 60 * 24 * 30;
const ACCESS_TOKEN = `${base64url({ alg: "HS256", typ: "JWT" })}.${base64url({
  sub: USER_ID,
  role: "authenticated",
  aud: "authenticated",
  email: DEMO_EMAIL,
  exp: EXPIRES_AT,
  iat: nowSec,
  session_id: "22222222-2222-4222-8222-222222222222",
})}.mock-signature`;
const REFRESH_TOKEN = "mock-refresh-token";

function makeUser() {
  return {
    id: USER_ID,
    aud: "authenticated",
    role: "authenticated",
    email: DEMO_EMAIL,
    email_confirmed_at: "2025-01-10T09:00:00.000Z",
    phone: "",
    confirmed_at: "2025-01-10T09:00:00.000Z",
    last_sign_in_at: new Date().toISOString(),
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { display_name: DISPLAY_NAME },
    identities: [],
    created_at: "2025-01-10T09:00:00.000Z",
    updated_at: new Date().toISOString(),
    is_anonymous: false,
  };
}

function localDateAt(daysAgo, hour, minute) {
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

const entryFixtures = [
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

function makeEntries() {
  return entryFixtures.map((entry, index) => {
    const createdAt = localDateAt(entry.daysAgo, entry.hour, entry.minute);

    return {
      id: `a1000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
      user_id: USER_ID,
      title: entry.title,
      content: entry.content,
      mood: entry.mood,
      tags: entry.tags,
      is_pinned: entry.is_pinned,
      created_at: createdAt,
      updated_at: createdAt,
    };
  });
}

const state = {
  user: makeUser(),
  entries: makeEntries(),
  images: [],
};

function resetState() {
  state.user = makeUser();
  state.entries = makeEntries();
  state.images = [];
}

const reservedParams = new Set([
  "select",
  "order",
  "limit",
  "offset",
  "columns",
  "on_conflict",
]);

function corsHeaders(req) {
  return {
    "Access-Control-Allow-Origin": req.headers.origin ?? "*",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD",
    "Access-Control-Allow-Headers":
      req.headers["access-control-request-headers"] ??
      "authorization, apikey, content-type, accept, prefer, range, x-client-info, x-supabase-api-version",
    "Access-Control-Expose-Headers": "content-range",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function sendJson(res, status, body, req, extraHeaders = {}) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...corsHeaders(req),
    ...extraHeaders,
  });
  res.end(payload);
}

function pgrstError(code, message) {
  return { code, message, details: null, hint: null };
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        resolve(raw);
      }
    });
  });
}

function applyFilters(rows, url) {
  let result = rows;

  for (const [key, value] of url.searchParams.entries()) {
    if (reservedParams.has(key)) continue;

    if (value.startsWith("eq.")) {
      const target = value.slice(3);
      result = result.filter((row) => String(row[key]) === target);
    } else if (value.startsWith("neq.")) {
      const target = value.slice(4);
      result = result.filter((row) => String(row[key]) !== target);
    } else if (value.startsWith("in.(") && value.endsWith(")")) {
      const targets = value
        .slice(4, -1)
        .split(",")
        .map((item) => item.trim().replace(/^"|"$/g, ""));
      result = result.filter((row) => targets.includes(String(row[key])));
    } else if (value.startsWith("is.")) {
      const target = value.slice(3);
      result = result.filter((row) =>
        target === "null" ? row[key] === null : String(row[key]) === target,
      );
    }
  }

  return result;
}

function sortRows(rows, url) {
  const orders = url.searchParams
    .getAll("order")
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  if (orders.length === 0) return rows;

  return [...rows].sort((a, b) => {
    for (const order of orders) {
      const [field, ...options] = order.split(".");
      const direction = options.includes("desc") ? -1 : 1;
      const nullsFirst = options.includes("nullsfirst");
      const aValue = a[field];
      const bValue = b[field];

      if (aValue === bValue) continue;
      if (aValue === null || aValue === undefined) {
        return nullsFirst ? -1 : 1;
      }
      if (bValue === null || bValue === undefined) {
        return nullsFirst ? 1 : -1;
      }

      let comparison;
      if (typeof aValue === "boolean" && typeof bValue === "boolean") {
        comparison = Number(aValue) - Number(bValue);
      } else {
        comparison = String(aValue) < String(bValue) ? -1 : 1;
      }

      return comparison * direction;
    }

    return 0;
  });
}

function paginate(rows, url) {
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const limitParam = url.searchParams.get("limit");
  const limit = limitParam === null ? rows.length : Number(limitParam);

  return rows.slice(offset, offset + limit);
}

function project(row, select) {
  if (!select || select === "*") return { ...row };

  const fields = select
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);
  const projected = {};

  for (const field of fields) {
    if (field in row) projected[field] = row[field];
  }

  return projected;
}

function wantsSingle(url, req) {
  const accept = String(req.headers.accept ?? "");
  return (
    accept.includes("application/vnd.pgrst.object+json") ||
    url.searchParams.get("select")?.includes("vnd.pgrst.object") === true
  );
}

function prefersRepresentation(req, url) {
  return (
    String(req.headers.prefer ?? "").includes("return=representation") ||
    url.searchParams.has("select")
  );
}

function contentRange(total) {
  return total > 0 ? `0-${total - 1}/${total}` : "*/0";
}

function authToken(req) {
  const header = String(req.headers.authorization ?? "");
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function sessionPayload() {
  return {
    access_token: ACCESS_TOKEN,
    token_type: "bearer",
    expires_in: EXPIRES_AT - Math.floor(Date.now() / 1000),
    expires_at: EXPIRES_AT,
    refresh_token: REFRESH_TOKEN,
    user: state.user,
  };
}

function handleJournalEntries(req, res, url, body) {
  if (req.method === "GET" || req.method === "HEAD") {
    const rows = paginate(
      sortRows(applyFilters(state.entries, url), url),
      url,
    );
    const select = url.searchParams.get("select");
    const projected = rows.map((row) => project(row, select));

    if (wantsSingle(url, req)) {
      if (projected.length !== 1) {
        return sendJson(
          res,
          406,
          pgrstError("PGRST116", "The result contains 0 rows"),
          req,
        );
      }
      return sendJson(res, 200, projected[0], req);
    }

    return sendJson(res, 200, projected, req, {
      "Content-Range": contentRange(projected.length),
    });
  }

  if (req.method === "POST") {
    const inputs = Array.isArray(body) ? body : [body];
    const created = inputs.map((input) => ({
      id:
        typeof input?.id === "string" && input.id
          ? input.id
          : crypto.randomUUID(),
      user_id: input?.user_id ?? USER_ID,
      title: input?.title ?? null,
      content: input?.content ?? "",
      mood: input?.mood ?? null,
      tags: input?.tags ?? [],
      is_pinned: input?.is_pinned ?? false,
      created_at: input?.created_at ?? new Date().toISOString(),
      updated_at:
        input?.updated_at ?? input?.created_at ?? new Date().toISOString(),
    }));

    state.entries.unshift(...created);

    if (!prefersRepresentation(req, url)) {
      return sendJson(res, 201, undefined, req);
    }

    const select = url.searchParams.get("select");
    const projected = created.map((row) => project(row, select));

    if (wantsSingle(url, req)) {
      return sendJson(res, 201, projected[0], req);
    }
    return sendJson(res, 201, projected, req);
  }

  if (req.method === "PATCH") {
    const matches = applyFilters(state.entries, url);
    const updates = body && typeof body === "object" && !Array.isArray(body)
      ? body
      : {};
    const updated = matches.map((row) => ({
      ...row,
      ...updates,
      updated_at: updates.updated_at ?? new Date().toISOString(),
    }));

    for (const next of updated) {
      const index = state.entries.findIndex((row) => row.id === next.id);
      if (index !== -1) state.entries[index] = next;
    }

    const select = url.searchParams.get("select");
    const projected = updated.map((row) => project(row, select));

    if (wantsSingle(url, req)) {
      if (projected.length !== 1) {
        return sendJson(
          res,
          406,
          pgrstError("PGRST116", "The result contains 0 rows"),
          req,
        );
      }
      return sendJson(res, 200, projected[0], req);
    }

    return sendJson(res, 200, projected, req);
  }

  if (req.method === "DELETE") {
    const matches = applyFilters(state.entries, url);
    const ids = new Set(matches.map((row) => row.id));
    state.entries = state.entries.filter((row) => !ids.has(row.id));
    state.images = state.images.filter((image) => !ids.has(image.entry_id));

    const select = url.searchParams.get("select");
    const projected = matches.map((row) => project(row, select));

    if (wantsSingle(url, req)) {
      if (projected.length !== 1) {
        return sendJson(
          res,
          406,
          pgrstError("PGRST116", "The result contains 0 rows"),
          req,
        );
      }
      return sendJson(res, 200, projected[0], req);
    }

    return sendJson(res, 200, projected, req);
  }

  return sendJson(res, 405, pgrstError("PGRST000", "Method not allowed"), req);
}

function handleJournalImages(req, res, url, body) {
  if (req.method === "GET" || req.method === "HEAD") {
    const rows = paginate(
      sortRows(applyFilters(state.images, url), url),
      url,
    );
    const select = url.searchParams.get("select");
    const projected = rows.map((row) => project(row, select));
    const prefer = String(req.headers.prefer ?? "");

    if (req.method === "HEAD" || prefer.includes("count=exact")) {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Range": contentRange(rows.length),
        ...corsHeaders(req),
      });
      res.end();
      return;
    }

    if (wantsSingle(url, req)) {
      if (projected.length !== 1) {
        return sendJson(
          res,
          406,
          pgrstError("PGRST116", "The result contains 0 rows"),
          req,
        );
      }
      return sendJson(res, 200, projected[0], req);
    }

    return sendJson(res, 200, projected, req, {
      "Content-Range": contentRange(projected.length),
    });
  }

  if (req.method === "POST") {
    const inputs = Array.isArray(body) ? body : [body];
    const created = inputs.map((input) => ({
      id: input?.id ?? crypto.randomUUID(),
      entry_id: input?.entry_id,
      user_id: input?.user_id ?? USER_ID,
      storage_path: input?.storage_path,
      created_at: new Date().toISOString(),
    }));

    state.images.push(...created);

    if (!prefersRepresentation(req, url)) {
      return sendJson(res, 201, undefined, req);
    }

    const select = url.searchParams.get("select");
    const projected = created.map((image) => project(image, select));
    return sendJson(
      res,
      201,
      wantsSingle(url, req) ? projected[0] : projected,
      req,
    );
  }

  if (req.method === "DELETE") {
    const matches = applyFilters(state.images, url);
    const ids = new Set(matches.map((image) => image.id));
    state.images = state.images.filter((image) => !ids.has(image.id));
    const select = url.searchParams.get("select");
    const projected = matches.map((image) => project(image, select));
    return sendJson(res, 200, projected, req);
  }

  return sendJson(res, 405, pgrstError("PGRST000", "Method not allowed"), req);
}

function handleStorage(url, req, res) {
  if (url.pathname.includes("/object/list/")) {
    return sendJson(res, 200, [], req);
  }
  if (url.pathname.includes("/object/sign/")) {
    return sendJson(res, 200, { signedURL: "/mock-image" }, req);
  }
  return sendJson(res, 200, {}, req);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  const path = url.pathname;
  const body =
    (req.method === "POST" || req.method === "PUT" || req.method === "PATCH") &&
    !path.startsWith("/storage/v1/")
      ? await readBody(req)
      : null;

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  if (path === "/__health") {
    return sendJson(res, 200, { ok: true }, req);
  }

  if (path === "/__reset" && req.method === "POST") {
    resetState();
    return sendJson(
      res,
      200,
      { ok: true, entries: state.entries.length },
      req,
    );
  }

  if (path === "/auth/v1/token" && req.method === "POST") {
    const grantType = url.searchParams.get("grant_type");

    if (grantType === "password") {
      const email = String(body?.email ?? "").trim().toLowerCase();
      if (email !== DEMO_EMAIL || body?.password !== DEMO_PASSWORD) {
        return sendJson(
          res,
          400,
          {
            code: 400,
            error_code: "invalid_credentials",
            msg: "Invalid login credentials",
          },
          req,
        );
      }
      return sendJson(res, 200, sessionPayload(), req);
    }

    if (grantType === "refresh_token") {
      return sendJson(res, 200, sessionPayload(), req);
    }

    return sendJson(
      res,
      400,
      { code: 400, error_code: "unsupported_grant_type", msg: "Unsupported grant type" },
      req,
    );
  }

  if (path === "/auth/v1/user") {
    if (req.method === "GET") {
      if (authToken(req) !== ACCESS_TOKEN) {
        return sendJson(
          res,
          401,
          { code: 401, error_code: "bad_jwt", msg: "invalid JWT" },
          req,
        );
      }
      return sendJson(res, 200, state.user, req);
    }

    if (req.method === "PUT") {
      if (body?.email) state.user.email = String(body.email).trim().toLowerCase();
      if (body?.password) {
        // Password changes are accepted by the mock without changing the fixture.
      }
      if (body?.data && typeof body.data === "object") {
        state.user.user_metadata = { ...state.user.user_metadata, ...body.data };
      }
      state.user.updated_at = new Date().toISOString();
      return sendJson(res, 200, state.user, req);
    }
  }

  if (path === "/auth/v1/logout" && req.method === "POST") {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  if (path === "/auth/v1/recover" && req.method === "POST") {
    return sendJson(res, 200, {}, req);
  }

  if (path === "/rest/v1/journal_entries") {
    return handleJournalEntries(req, res, url, body);
  }

  if (path === "/rest/v1/journal_entry_images") {
    return handleJournalImages(req, res, url, body);
  }

  if (path.startsWith("/storage/v1/")) {
    return handleStorage(url, req, res);
  }

  return sendJson(res, 404, { error: "not_found", path }, req);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Mock Supabase listening on http://127.0.0.1:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
