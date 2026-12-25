import { expect, test } from "@playwright/test";

const mockUrl = `http://127.0.0.1:${process.env.E2E_MOCK_PORT ?? 54321}`;

test.beforeEach(async ({ request }) => {
  const response = await request.post(`${mockUrl}/__reset`);
  expect(response.ok()).toBe(true);
});

test("login → create entry → edit entry → calendar", async ({ page }) => {
  const suffix = Date.now().toString(36);
  const title = `Smoke-тест ${suffix}`;
  const editedTitle = `Оновлений запис ${suffix}`;
  const content = "Перший запис для димового тесту.";
  const editedContent = "Оновлений текст після редагування.";

  await page.goto("/auth/login");
  await expect(
    page.getByRole("heading", { name: "Вітаємо знову" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Увійти в демо" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", { name: /Олена Ковальчук/ }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: /Що у вас на думці сьогодні/ })
    .click();
  await page.getByLabel("Заголовок", { exact: true }).fill(title);
  await page.getByLabel("Текст запису", { exact: true }).fill(content);
  await page.getByRole("button", { name: "Записати", exact: true }).click();

  const createdCard = page.locator("article").filter({
    has: page.getByRole("heading", { name: title, exact: true }),
  });
  await expect(createdCard).toBeVisible();
  await expect(createdCard).toContainText(content);

  await createdCard
    .getByRole("button", { name: "Редагувати запис", exact: true })
    .click();

  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await sheet.getByLabel("Заголовок", { exact: true }).fill(editedTitle);
  await sheet.getByLabel("Текст запису", { exact: true }).fill(editedContent);
  await sheet.getByRole("button", { name: "Зберегти", exact: true }).click();

  await expect(
    sheet
      .getByRole("heading", { name: editedTitle, exact: true })
      .last(),
  ).toBeVisible();
  await expect(sheet).toContainText(editedContent);
  await expect(
    sheet.getByRole("button", { name: "Редагувати", exact: true }),
  ).toBeVisible();
  await sheet.getByRole("button", { name: "Закрити", exact: true }).click();
  await expect(sheet).toBeHidden();

  const editedCard = page.locator("article").filter({
    has: page.getByRole("heading", { name: editedTitle, exact: true }),
  });
  await expect(editedCard).toBeVisible();
  await expect(editedCard).toContainText(editedContent);

  await page.getByRole("link", { name: "Календар", exact: true }).click();
  await expect(page).toHaveURL(/\/calendar$/);
  await expect(
    page.getByRole("heading", { name: "Календар", exact: true }),
  ).toBeVisible();
  await expect(page.getByText(editedTitle, { exact: true })).toBeVisible();
});
